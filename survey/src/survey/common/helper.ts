import { faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import moment from 'moment-business-days';
import { _isBlank } from 'chaire-lib-common/lib/utils/LodashExtensions';
import config from 'evolution-common/lib/config/project.config';
import { Journey, Person, Segment, UserInterviewAttributes } from 'evolution-common/lib/services/questionnaire/types';
import { getResponse } from 'evolution-common/lib/utils/helpers';
import * as odSurveyHelper from 'evolution-common/lib/services/odSurvey/helpers';
import { WidgetFactoryOptions } from 'evolution-common/lib/services/questionnaire/sections/types';
import {
    getFormattedDate,
    validateButtonAction,
    validateButtonActionWithCompleteSection
} from 'evolution-frontend/lib/services/display/frontendHelper';
import { Mode } from 'evolution-common/lib/services/odSurvey/types';

// FIXME Move elsewhere as we start using Evolution's builtin sections. It is
// here to be available for widgets.ts, sections.ts and questionnaire.ts files.
// Consider moving those defaults to evolution-frontend, all those functions
// come from evolution-frontend or evolution-common anyway and it's copy-pasted
// from other surveys.
export const widgetFactoryOptions: WidgetFactoryOptions = {
    getFormattedDate: getFormattedDate,
    buttonActions: {
        validateButtonActionWithCompleteSection: validateButtonActionWithCompleteSection,
        validateButtonAction: validateButtonAction
    },
    iconMapper: { 'check-circle': faCheckCircle }
};

/**
 * Return whether the home section should be considered as completed
 *
 * TODO Parameterize the fields and conditions to check for the section in
 * Evolution instead of requiring this function
 *
 * @param interview
 * @returns
 */
export const homeSectionComplete = (interview: UserInterviewAttributes): boolean => {
    const household = odSurveyHelper.getHousehold({ interview });
    const homeGeometry = getResponse(interview, 'home.geography.geometry.coordinates');
    return !(
        _isBlank(household) ||
        _isBlank(household.size) ||
        _isBlank(household.carNumber) ||
        _isBlank(homeGeometry)
    );
};

/**
 * Return whether the household members section should be considered as
 * completed
 *
 * TODO Parameterize the fields and conditions to check for the section in
 * Evolution instead of requiring this function
 * @param interview
 * @returns
 */
export const householdMembersSectionComplete = (interview: UserInterviewAttributes): boolean => {
    if (!homeSectionComplete(interview)) {
        return false;
    }
    const household = odSurveyHelper.getHousehold({ interview });
    const personCount = odSurveyHelper.countPersons({ interview });
    // FIXME If household size is less than person count, that's ok, we have
    // manually decremented, the participant should have gone to fix it in the
    // household section, if he did not and went directly to the trips (because
    // he already entered data further in the interview), we keep it as is. The
    // check used to be with !== but that prevent from completing the household
    // section when a member was manually added. Return to !==  when
    // https://github.com/chairemobilite/evolution/issues/1132 is fixed
    if (household.size > personCount) {
        return false;
    }
    const persons = odSurveyHelper.getPersonsArray({ interview });
    return persons.every((person) => basicInfoForPersonComplete(person, household.size));
};

// TODO Parameterize the fields and conditions to check for the section in
// Evolution instead of requiring this function
const basicInfoForPersonComplete = function (person: Person, householdSize) {
    return !(
        _isBlank(person) ||
        _isBlank(person.age) ||
        (_isBlank(person.sexAssignedAtBirth) && _isBlank(person.gender) && person.age >= 5) ||
        (householdSize > 1 && _isBlank(person.nickname)) ||
        (_isBlank(person.drivingLicenseOwnership) && person.age >= config.ages.drivingLicenseAge)
    );
};

/**
 * Whether the person is a student
 * TODO Parameterize the fields and conditions to check for the section in
 * Evolution instead of requiring this function
 * @param person
 * @returns
 */
export const isStudent = (person: Person) => {
    if (_isBlank(person)) {
        return false;
    }
    return ['fullTimeStudent', 'partTimeStudent', 'workerAndStudent'].includes(person.occupation);
};

/**
 * Whether the person is a worker
 * @param person
 * @returns
 */
export const isWorker = (person: Person) => {
    if (_isBlank(person)) {
        return false;
    }
    return ['fullTimeWorker', 'partTimeWorker', 'workerAndStudent'].includes(person.occupation);
};

export const getInterviewableLongDistancePersons = (interview: UserInterviewAttributes) =>
    odSurveyHelper.getPersonsArray({ interview }).filter((person) => person.age >= config.ages.householdMinimumAge);

/**
 * Get the household members who did long distance trips in the period.
 * Undefined if the questions are not answered or the answers are out of date
 *
 * @param interview The interview
 * @returns The household members with long distance trips in period,
 * can be empty. Undefined if the questions are unanswered
 */
export const getPersonsWithLongDistanceTrips = (interview: UserInterviewAttributes): Person[] | undefined => {
    const candidates = getInterviewableLongDistancePersons(interview);
    if (candidates.length === 1) {
        const personDidLongDistanceTrip = getResponse(
            interview,
            'household.personDidLongDistanceTripsInDateRangeSizeOne'
        );
        return personDidLongDistanceTrip === 'yes' ? candidates : personDidLongDistanceTrip === 'no' ? [] : undefined;
    }

    // Return the persons who did long distance trips
    const personUuidsWithLongDistanceTrips = getResponse(
        interview,
        'household.personsWithLongDistanceTripsInDateRange',
        null
    );
    if (!Array.isArray(personUuidsWithLongDistanceTrips)) {
        // Question is unanswered or badly answered
        return undefined;
    }

    // Return empty array no one did trips
    if (personUuidsWithLongDistanceTrips.length === 1 && personUuidsWithLongDistanceTrips[0] === 'none') {
        return [];
    }

    // Make sure the answered persons are among the candidates. If the count
    // does not match, the answer may be outdated, return undefined to make sure
    // it is asked again.
    const personsWithLongDistanceTrips = candidates.filter((person) =>
        personUuidsWithLongDistanceTrips.includes(person._uuid)
    );
    return personsWithLongDistanceTrips.length === personUuidsWithLongDistanceTrips.length
        ? personsWithLongDistanceTrips
        : undefined;
};
