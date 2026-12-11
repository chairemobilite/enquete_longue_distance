import moment from 'moment';
import { _isBlank } from 'chaire-lib-common/lib/utils/LodashExtensions';
import { validateAccessCode } from 'evolution-backend/lib/services/accessCode';
import { getResponse } from 'evolution-common/lib/utils/helpers';
import { getPreFilledResponseByPath } from 'evolution-backend/lib/services/interviews/serverFieldUpdate';
import participantsDbQueries from 'evolution-backend/lib/models/participants.db.queries';
import { eightDigitsAccessCodeFormatter } from 'evolution-common/lib/utils/formatters';
import { InterviewAttributes } from 'evolution-common/lib/services/questionnaire/types';
import { postalCodeValidation } from 'evolution-common/lib/services/widgets/validations/validations';
import { getPersonsWithLongDistanceTrips } from '../common/commonHelpers';
import { randomInArray } from 'chaire-lib-common/lib/utils/RandomUtils';

// *** Code for the home address prefill **
const HOME_ADDRESS_KEY = 'home.address';
const HOME_ADDRESS_IS_PREFILLED_KEY = 'home._addressIsPrefilled';
const getPrefilledForAccessCode = async (accessCode, interview) => {
    const prefilledResponses = await getPreFilledResponseByPath(accessCode, interview);
    if (prefilledResponses[HOME_ADDRESS_KEY] !== undefined) {
        prefilledResponses[HOME_ADDRESS_IS_PREFILLED_KEY] = true;
    }
    return prefilledResponses;
};

// Use the postal code validation to validate the postal code
// FIXME We can't use the postal code validation from the widget directly here because it's in a .tsx file and the `checkValidation` function from which this functionw as copy-pasted also is in the evolution-frontend package, so we can't use it in the backend.
const validatePostalCode = (postalCode: string, interview: InterviewAttributes): boolean => {
    const validationsGroup = postalCodeValidation(postalCode, undefined, interview, 'home.postalCode');
    for (let i = 0; i < validationsGroup.length; i++) {
        if (validationsGroup[i].validation === true) {
            return false;
        }
    }
    return true;
};
// Get the postal code from the participant username. If the username does not have a "accessCode-postalCode" pattern, it will return undefined.
const getPostalCodeFromParticipant = async (interview: InterviewAttributes): Promise<string | undefined> => {
    const participant = await participantsDbQueries.getById(interview.participant_id);
    if (!participant) {
        return undefined;
    }
    // The postal code is the last part of the username, after the second '-'
    const postalCode = participant.username.split('-', 3).slice(-1)[0];
    if (_isBlank(postalCode)) {
        return undefined;
    }
    // The login form already checked the format and the validity of the postal
    // code, so if it's valid, we can return it. If it's invalid, it's a
    // participant username that does not contain a postal code and that
    // happened to use a similar pattern, we return undefined so it falls in the
    // default case. This is really custom to this specific survey where byField
    // is the only auth method and some interviews may be started by
    // interviewers. Not to be copied lightly to other surveys.
    if (!_isBlank(postalCode) && validatePostalCode(postalCode, interview)) {
        return postalCode;
    }
    return undefined;
};

const LONG_DISTANCE_TRIP_RANGE_FIELD = '_longDistanceTripsDateRange';
// Set the long distance date range for the current interview if not set
const setDateRangeIfNotSet = (interview) => {
    const tripRange = getResponse(interview, LONG_DISTANCE_TRIP_RANGE_FIELD, null);
    if (!Array.isArray(tripRange)) {
        // FIXME Determine if this is correct, 4 entire weeks starting a sunday and ending last saturday (excluding today)
        const today = moment().startOf('day');
        // set day of week to last saturday. Saturday this week is 6. 6 - 7 = -1 for last saturday
        const lastSaturday = today.clone().day(-1);

        const range = {
            start: lastSaturday.clone().subtract(27, 'days').format('YYYY-MM-DD'), // Sunday, 4 weeks earlier
            end: lastSaturday.clone().endOf('day').format('YYYY-MM-DD') // Saturday
        };

        return { [`${LONG_DISTANCE_TRIP_RANGE_FIELD}`]: [range.start, range.end] };
    }
    return {};
};

const initializeJourneysIfRequired = (interview: InterviewAttributes) => {
    // Get the persons who did long distance travel in the household
    // FIXME Move this on the server isntead
    const selectedPersonId = getResponse(interview, '_activePersonId', null);
    const personsWithLdTrips = getPersonsWithLongDistanceTrips(interview);

    if (personsWithLdTrips === undefined || personsWithLdTrips.length === 0) {
        throw new Error(
            'initializeJourneysIfRequired: error getting persons with long distance trips, undefined answer'
        );
    }

    // If the active person did long distance trips, return without changes
    if (
        typeof selectedPersonId === 'string' &&
        personsWithLdTrips.some((person) => person._uuid === selectedPersonId)
    ) {
        return {};
    }

    // Pick a random person among those who did long distance trips
    const selectedPerson = randomInArray(personsWithLdTrips);
    // Set the active person ID and initialize their journeys
    const responseContent = {
        _activePersonId: selectedPerson._uuid,
        [`household.persons.${selectedPerson._uuid}.journeys`]: {}
    };

    // If there was a previous person who did not do trips, delete the person's journeys
    if (typeof selectedPersonId === 'string') {
        responseContent[`household.persons.${selectedPersonId}.journeys`] = undefined;
    }

    return responseContent;
};

export default [
    {
        field: 'accessCode',
        callback: async (interview: InterviewAttributes, value) => {
            try {
                const properlyFormattedAccessCode =
                    typeof value === 'string' ? eightDigitsAccessCodeFormatter(value) : value;
                // Only valid access codes should be processed
                if (_isBlank(value) || !validateAccessCode(properlyFormattedAccessCode)) {
                    return {};
                }
                // To avoid multiple changes to the access code, we check if it has already been confirmed, if so, simply return.
                const accessCodeConfirmed = getResponse(interview, '_accessCodeConfirmed', false);
                if (accessCodeConfirmed) {
                    return {};
                }

                // Get prefilled responses for this access code
                const prefilledResponsesForAccessCode = await getPrefilledForAccessCode(
                    properlyFormattedAccessCode,
                    interview
                );

                // Do not prefill answers if the postal code is not the same as the one used in this survey
                const postalCode = await getPostalCodeFromParticipant(interview);
                const prefilledResponses =
                    postalCode !== undefined &&
                    prefilledResponsesForAccessCode['home.postalCode'] &&
                    prefilledResponsesForAccessCode['home.postalCode'] !== postalCode
                        ? {
                            _postalCodeMismatch: true,
                            _userPostalCode: postalCode
                        }
                        : prefilledResponsesForAccessCode;

                if (properlyFormattedAccessCode !== value) {
                    prefilledResponses['accessCode'] = properlyFormattedAccessCode;
                }
                // Set the access code as confirmed
                prefilledResponses['_accessCodeConfirmed'] = true;
                return prefilledResponses;
            } catch (error) {
                console.error('error getting server update fields for accessCode', error);
                return {};
            }
        }
    },
    {
        field: '_interviewFinished',
        callback: async (interview, value) => {
            try {
                if (value !== true) {
                    // Ignore all values but true
                    return {};
                }
                // Set the interview as completed if it is set for the first time
                const isInterviewCompleted = getResponse(interview, '_isCompleted', false);
                if (!isInterviewCompleted) {
                    return {
                        _isCompleted: true,
                        _completedAt: Math.ceil(Date.now() / 1000) // Set the completedAt timestamp to now
                    };
                }
                return {};
            } catch (error) {
                console.error('error attempting to set the interview as completed', error);
                return {};
            }
        }
    },
    {
        field: '_sections._actions',
        runOnValidatedData: false, // make sure not to run in validation mode!
        callback: async (interview: InterviewAttributes, value) => {
            try {
                // FIXME When
                // https://github.com/chairemobilite/evolution/issues/1138 is
                // implemented, this should be done in that hook and not here, as it
                // is a hack to hook on a field that is updated right after a new
                // login/access
                const responseContent = setDateRangeIfNotSet(interview);

                if (Array.isArray(value)) {
                    const lastAction = value[value.length - 1];
                    // If entering the journeys section, see if we need to initialize the journeys for a random person
                    if (lastAction.section === 'journeys') {
                        const journeyResponses = initializeJourneysIfRequired(interview);
                        Object.assign(responseContent, journeyResponses);
                    }
                }
                return responseContent;
            } catch (error) {
                console.error('error evaluating if the assigned day needs to be modified', error);
                return {};
            }
        }
    }
];
