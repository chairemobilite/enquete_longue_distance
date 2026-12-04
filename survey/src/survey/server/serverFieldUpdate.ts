import { _isBlank } from 'chaire-lib-common/lib/utils/LodashExtensions';
import { validateAccessCode } from 'evolution-backend/lib/services/accessCode';
import { getResponse } from 'evolution-common/lib/utils/helpers';
import { getPreFilledResponseByPath } from 'evolution-backend/lib/services/interviews/serverFieldUpdate';
import participantsDbQueries from 'evolution-backend/lib/models/participants.db.queries';
import { eightDigitsAccessCodeFormatter } from 'evolution-common/lib/utils/formatters';
import { InterviewAttributes } from 'evolution-common/lib/services/questionnaire/types';
import { postalCodeValidation } from 'evolution-common/lib/services/widgets/validations/validations';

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
    }
];
