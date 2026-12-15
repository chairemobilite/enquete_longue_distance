import { _isBlank } from 'chaire-lib-common/lib/utils/LodashExtensions';
import { Person, WidgetConditional } from 'evolution-common/lib/services/questionnaire/types';
import * as surveyHelper from 'evolution-common/lib/utils/helpers';
import * as odSurveyHelper from 'evolution-common/lib/services/odSurvey/helpers';
import { checkConditionals } from 'evolution-common/lib/services/widgets/conditionals/checkConditionals';
import { getInterviewableLongDistancePersons, LongDistanceJourney } from './commonHelpers';
import { isStudentFromEnrolled } from './customHelpers';
import { journeyHasNightsAwayFromHome } from './conditionals';

const isSchoolEnrolledTrueValues = [
    'kindergarten',
    'childcare',
    'primarySchool',
    'secondarySchool',
    'schoolAtHome',
    'other'
];

// Don't show Question and give 'Québec' as default value
export const hiddenWithQuebecAsDefaultValueCustomConditional: WidgetConditional = (_interview) => {
    return [false, 'Québec'];
};

// Don't show Question and give 'Canada' as default value
export const hiddenWithCanadaAsDefaultValueCustomConditional: WidgetConditional = (_interview) => {
    return [false, 'Canada'];
};

// Custom conditional, because it sets the hidden value to the household's
// response. Can be a generator conditional when
// https://github.com/chairemobilite/evolution/issues/1880 is fixed
export const hasOnePersonWithDisabilityOrHhSize1CustomConditional: WidgetConditional = (interview) => {
    return checkConditionals({
        interview,
        conditionals: [
            {
                path: 'household.atLeastOnePersonWithDisability',
                comparisonOperator: '===',
                value: 'yes'
            },
            {
                logicalOperator: '||',
                path: 'household.size',
                comparisonOperator: '===',
                value: 1
            }
        ],
        valueWhenHidden: surveyHelper.getResponse(interview, 'household.atLeastOnePersonWithDisability', null) as
            string | null
    });
};

// Stay hidden and put some default value if the person is a student or a worker
export const personOccupationCustomConditional: WidgetConditional = (interview, path) => {
    const person = surveyHelper.getResponse(interview, path, null, '../') as Person;
    const age: any = surveyHelper.getResponse(interview, path, null, '../age');
    const schoolType: any = surveyHelper.getResponse(interview, path, null, '../schoolType');
    const isStudent: boolean = person.studentType === 'fullTime' || person.studentType === 'partTime';
    const isWorker: boolean = person.workerType === 'fullTime' || person.workerType === 'partTime';

    if (_isBlank(age) || _isBlank(person.workerType) || _isBlank(person.studentType)) {
        return [false, null];
    } else if (isStudent && isWorker) {
        return [false, 'workerAndStudent'];
    } else if (isStudent && person.studentType === 'fullTime') {
        return [false, 'fullTimeStudent'];
    } else if (isStudent && person.studentType === 'partTime') {
        return [false, 'partTimeStudent'];
    } else if (isWorker && person.workerType === 'fullTime') {
        return [false, 'fullTimeWorker'];
    } else if (isWorker && person.workerType === 'partTime') {
        return [false, 'partTimeWorker'];
    } else if (schoolType && !isSchoolEnrolledTrueValues.includes(schoolType)) {
        return [false, 'other'];
    }
    //condition if not hidden choices
    return [!_isBlank(age) && age >= 14 && !isStudent && !isWorker, null];
};

export const personUsualSchoolPlaceNameCustomConditional: WidgetConditional = (interview, path) => {
    const person = surveyHelper.getResponse(interview, path, null, '../../') as Person;
    const schoolPlaceType = person.schoolPlaceType;

    const childrenCase = isStudentFromEnrolled(person) && person.schoolType !== 'schoolAtHome';
    return [['onLocation', 'hybrid'].includes(schoolPlaceType) || childrenCase, null];
};

export const accessCodeIsSetCustomConditional: WidgetConditional = (interview, path) => {
    // Do not show the access code if it is set and confirmed, but keep its value, to avoid the participant changing its value
    const accessCodeConfirmed = surveyHelper.getResponse(interview, '_accessCodeConfirmed', false);
    const accessCode = surveyHelper.getResponse(interview, path, null);
    return [!accessCodeConfirmed, accessCode];
};

// FIXME This conditional is used instead of the non custom
// `hasHouseholdSize2OrMoreConditional` because the person count can change in
// the household section without changing the household size. When
// https://github.com/chairemobilite/evolution/issues/1132 is fixed and this
// survey correctly updated, this custom conditional won't be necessary
export const hasPersonCount2OrMoreCustomConditional: WidgetConditional = (interview, path) => {
    const personCount = odSurveyHelper.countPersons({ interview });
    return [personCount >= 2, null];
};

export const hhMembers16PlusSizeOneCustomConditional: WidgetConditional = (interview) => {
    const personCount = getInterviewableLongDistancePersons(interview);
    return [personCount.length === 1, null];
};

export const hhMembers16PlusSizeMoreThanOneCustomConditional: WidgetConditional = (interview) => {
    const personCount = getInterviewableLongDistancePersons(interview);
    return [personCount.length >= 2, null];
};

export const hasAtLeastOneJourneyCustomConditional: WidgetConditional = (interview) => {
    const activePerson = odSurveyHelper.getActivePerson({ interview });
    const journeys = odSurveyHelper.getJourneysArray({ person: activePerson });
    return journeys.length > 0;
};

export const journeyHasNightsAwayFromHomeWithDefaultValueCustomConditional: WidgetConditional = (interview, path) => {
    // [boolean] is the type returned by the generated conditionals
    const [shouldDisplayWidget] = journeyHasNightsAwayFromHome(interview, path) as [boolean];
    if (shouldDisplayWidget) {
        return [shouldDisplayWidget];
    }
    // Set the value to 0 if the current journey structure is single day
    const journeyContext = odSurveyHelper.getJourneyContextFromPath({ interview, path });
    if (journeyContext === null) {
        throw new Error('journeyHasNightsAwayFromHomeWithDefaultValueCustomConditional: journey context not found');
    }
    return [shouldDisplayWidget, (journeyContext.journey as LongDistanceJourney).structure === 'singleDay' ? 0 : null];
};

/**
 * The activity of the visited place is not shown but takes the value set for the whole journey
 *
 * FIXME This condition cannot be done automatically by the generator as the
 * generator does not support relative paths to objects as `value_when_hidden`
 */
export const activityFromJourneyCustomConditional: WidgetConditional = (interview, path) => {
    // Set the value to 0 if the current journey structure is single day
    const journeyContext = odSurveyHelper.getJourneyContextFromPath({ interview, path });
    if (journeyContext === null) {
        throw new Error('activityFromJourneyCustomConditional: journey context not found');
    }
    return [false, (journeyContext.journey as LongDistanceJourney).activity];
};
