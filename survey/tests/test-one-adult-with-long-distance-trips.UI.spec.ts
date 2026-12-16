import { test, Page } from '@playwright/test';
import moment from 'moment';
import * as testHelpers from 'evolution-frontend/tests/ui-testing/testHelpers';
import * as surveyTestHelpers from 'evolution-frontend/tests/ui-testing/surveyTestHelpers';
import * as commonUITestsHelpers from './common-UI-tests-helpers';
import { LongDistanceSurveyObjectDetector } from './LongDistanceSurveyObjectDetector';

/*
 * Household with one adult and two children, where the adult made long
 * distance trips in the reference period.
 *
 * Since the adult is the only member of interviewable age (16 or older), the
 * traveler identification asks the yes/no question for this person only,
 * instead of the persons checkbox. The person made trips, so the journeys
 * section is shown and two journeys are entered for this person: a weekend
 * with the family at the same place, by car, and a single day trip repeated
 * a few times, with two modes of transport.
 *
 * See https://github.com/chairemobilite/enquete_longue_distance/issues/12
 */

// The page is set in the `beforeAll` hook
const context: testHelpers.CommonTestParameters['context'] = {
    page: null as unknown as Page,
    objectDetector: new LongDistanceSurveyObjectDetector(),
    widgetTestCounters: {}
};

// Survey credentials, must match a line of the preFilledDataSample.csv file
const postalCode = 'J1H 5C2';
const accessCode = '7357-3333';

// The reference period is the 4 weeks ending last saturday, see `setDateRangeIfNotSet` in the server field updates
/* @link file://./../src/survey/server/serverFieldUpdate.ts */
const lastSaturday = moment().startOf('day').day(-1);
const dateInReferencePeriod = (daysBeforeEnd: number) =>
    lastSaturday.clone().subtract(daysBeforeEnd, 'days').format('YYYY-MM-DD');

/********** Answers for this test case **********/

const homeSection: commonUITestsHelpers.HomeSection = {
    acceptToBeContactedForHelp: 'no',
    // Hidden, the participant does not accept to be contacted
    contactEmail: null,
    phoneNumber: null,
    // Pre-filled address, only the visibility of the fields is tested
    address: null,
    householdSize: 3,
    carNumber: 1,
    bicycleNumber: 0,
    // Hidden, there are no bicycles in the household
    electricBicycleNumber: null,
    atLeastOnePersonWithDisability: 'no'
};

// Full time worker, the only household member of interviewable age
const person1: commonUITestsHelpers.HouseholdMember = {
    personIndex: 0,
    nickname: 'Sam',
    age: 42,
    // Hidden, nobody in the household has a disability
    hasDisability: null,
    sexAssignedAtBirth: 'female',
    // Hidden, the sex assigned at birth is not 'preferNotToAnswer'
    gender: null,
    workerType: 'fullTime',
    studentType: 'no',
    // Hidden for persons older than 15
    schoolType: null,
    // Hidden, the occupation is deduced from the worker and student types
    occupation: null,
    // Hidden, the person is not on parental or sick leave
    workerTypeBeforeLeave: null,
    educationalAttainment: 'bachelorOrHigher',
    drivingLicenseOwnership: 'yes',
    carSharingMember: 'no',
    transitPasses: ['no'],
    workPlaceType: 'onLocation',
    // Hidden, the person is not on parental or sick leave
    workPlaceTypeBeforeLeave: null,
    // Hidden, the person is not a student
    schoolPlaceType: null,
    usualWorkPlace: { name: 'Université de Sherbrooke' },
    // Hidden, the person is not a student
    usualSchoolPlace: null,
    travelToWorkDays: ['no'],
    // Hidden, the person does not work remotely
    remoteWorkDays: null
};

// Child in secondary school, too young to be interviewed for long distance trips
const person2: commonUITestsHelpers.HouseholdMember = {
    personIndex: 1,
    nickname: 'Alex',
    age: 12,
    // Hidden, nobody in the household has a disability
    hasDisability: null,
    sexAssignedAtBirth: 'male',
    // Hidden, the sex assigned at birth is not 'preferNotToAnswer'
    gender: null,
    // Hidden for persons younger than 14
    workerType: null,
    // Hidden for persons younger than 16
    studentType: null,
    schoolType: 'secondarySchool',
    // Hidden, the worker and student types are not answered
    occupation: null,
    workerTypeBeforeLeave: null,
    // Hidden for persons younger than 15
    educationalAttainment: null,
    // Hidden for persons younger than 16
    drivingLicenseOwnership: null,
    carSharingMember: null,
    transitPasses: ['no'],
    // Work questions are hidden, the child is not a worker
    workPlaceType: null,
    workPlaceTypeBeforeLeave: null,
    // Hidden, the occupation is not set for children
    schoolPlaceType: null,
    usualWorkPlace: null,
    // Asked for children enrolled in a school
    usualSchoolPlace: { name: 'Séminaire de Sherbrooke' },
    travelToWorkDays: null,
    remoteWorkDays: null
};

// Child in primary school, too young to be interviewed for long distance trips
const person3: commonUITestsHelpers.HouseholdMember = {
    ...person2,
    personIndex: 2,
    nickname: 'Charlie',
    age: 8,
    sexAssignedAtBirth: 'female',
    schoolType: 'primarySchool',
    usualSchoolPlace: { name: 'École du Sacré-Coeur Sherbrooke' }
};

const longDistanceSection: commonUITestsHelpers.LongDistanceSection = {
    madeLongDistanceTripsInLastYear: 'yes',
    frequencyMayAugust: '04_12',
    frequencyJanuaryApril: '01_03',
    frequencySeptemberDecember: '04_12'
};

// Only the adult is of interviewable age, so the yes/no question is asked for this person
const travelerIdentificationSection: commonUITestsHelpers.TravelerIdentificationSection = {
    interviewablePersonsCount: 1,
    personsWithTrips: ['${personId[0]}']
};

const journeysSection: commonUITestsHelpers.JourneysSection = {
    journeys: [
        // Weekend with the whole family at the same place, by car
        {
            departureDate: dateInReferencePeriod(15),
            departurePeriod: 'evening',
            structure: 'multiDaySamePlace',
            overnightCount: 2,
            activity: 'leisureTourism',
            householdMembersInJourney: 3,
            visitedPlace: { name: 'Mont-Tremblant' },
            modes: [{ mode: 'carDriver', otherModeUsed: 'no' }],
            isRepeated: 'no',
            // Hidden, the journey is not repeated
            repeatedCount: null
        },
        // Single day trip alone, by bus then train, repeated a few times
        {
            departureDate: dateInReferencePeriod(5),
            departurePeriod: 'morning',
            structure: 'singleDay',
            // Hidden for single day journeys
            overnightCount: null,
            activity: 'visiting',
            householdMembersInJourney: 1,
            visitedPlace: { name: 'Trois-Rivières' },
            modes: [
                { mode: 'intercityBus', otherModeUsed: 'yes' },
                { mode: 'intercityTrain', otherModeUsed: 'no' }
            ],
            isRepeated: 'yes',
            repeatedCount: 2
        }
    ]
};

// Only the mandatory questions are answered
const endSection: commonUITestsHelpers.EndSection = {
    householdOwnership: 'tenant',
    householdIncome: 'refusal',
    wouldLikeToParticipateInOtherSurveysChaireMobilite: 'no',
    // Hidden, the participant does not want to participate in other surveys
    wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail: null
};

/********** Test setup **********/

// Configure the tests to run in serial mode (one after the other)
test.describe.configure({ mode: 'serial' });

// Initialize the test page and add it to the context
test.beforeAll(async ({ browser }) => {
    context.page = await testHelpers.initializeTestPage(browser, context.objectDetector);
});

// Delete the participant after the test
test.afterAll(async () => {
    await commonUITestsHelpers.deleteParticipantInterview(accessCode);
});

/********** Start the survey **********/
// Start the survey using an access code and postal code combination
surveyTestHelpers.startAndLoginWithAccessAndPostalCodes({
    context,
    title: 'Enquête Nationale Longue Distance 2027',
    accessCode,
    postalCode,
    expectedToExist: true,
    nextPageUrl: 'survey/home'
});

/********** Tests home section **********/
commonUITestsHelpers.fillHomeSectionTests({ context, homeSection });

/********** Tests household section **********/
commonUITestsHelpers.fillHouseholdSectionTests({ context, householdMembers: [person1, person2, person3] });

/********** Tests longDistance section **********/
commonUITestsHelpers.fillLongDistanceSectionTests({ context, longDistanceSection });

/********** Tests travelerIdentification section **********/
commonUITestsHelpers.fillTravelerIdentificationSectionTests({
    context,
    travelerIdentificationSection,
    nextPageUrl: '/survey/journeys'
});

/********** Tests journeys section **********/
commonUITestsHelpers.fillJourneysSectionTests({ context, journeysSection });

/********** Tests end section **********/
commonUITestsHelpers.fillEndSectionTests({ context, endSection });

/********** Tests completed section **********/
commonUITestsHelpers.fillCompletedSectionTests({ context });

/********** Log back in **********/
// Logout and log back in with same credentials, should log in directly to the completed section
testHelpers.logoutTest({ context });
testHelpers.hasConsentTest({ context });
testHelpers.startSurveyTest({ context });
testHelpers.registerWithAccessPostalCodeTest({
    context,
    postalCode,
    accessCode,
    expectedToExist: true,
    nextPageUrl: 'survey/completed'
});
