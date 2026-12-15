import { test, Page } from '@playwright/test';
import * as testHelpers from 'evolution-frontend/tests/ui-testing/testHelpers';
import * as surveyTestHelpers from 'evolution-frontend/tests/ui-testing/surveyTestHelpers';
import { SurveyObjectDetector } from 'evolution-frontend/tests/ui-testing/SurveyObjectDetectors';
import * as commonUITestsHelpers from './common-UI-tests-helpers';

/*
 * One person household, without long distance trips in the reference period.
 *
 * The answers are chosen so that the participant sees (almost) all the
 * possible questions: contact information, address, worker and student with
 * hybrid work and school places, vehicles, long distance trips in the last
 * year and all optional end questions. Since the person did no long distance
 * trip in the reference period, the journeys section is skipped.
 *
 * See https://github.com/chairemobilite/enquete_longue_distance/issues/7
 */

// The page is set in the `beforeAll` hook
const context: testHelpers.CommonTestParameters['context'] = {
    page: null as unknown as Page,
    objectDetector: new SurveyObjectDetector(),
    widgetTestCounters: {}
};

// Survey credentials, must match a line of the preFilledDataSample.csv file
const postalCode = 'G1R 5H1';
const accessCode = '7357-1111';

/********** Answers for this test case **********/

const homeSection: commonUITestsHelpers.HomeSection = {
    acceptToBeContactedForHelp: 'yes',
    contactEmail: 'test@test.com',
    phoneNumber: '438-456-7890',
    // Same address as the pre-filled data, entered again to test the address questions and geocoding
    address: {
        address: '700, boul. René-Lévesque Est',
        city: 'Québec',
        postalCode
    },
    householdSize: 1,
    carNumber: 1,
    bicycleNumber: 1,
    electricBicycleNumber: 1,
    // Hidden for a one person household
    atLeastOnePersonWithDisability: null
};

// Full time worker and part time student, with hybrid work and school places
const person: commonUITestsHelpers.HouseholdMember = {
    personIndex: 0,
    // Hidden for a one person household
    nickname: null,
    age: 30,
    hasDisability: 'no',
    // 'preferNotToAnswer' shows the gender question
    sexAssignedAtBirth: 'preferNotToAnswer',
    gender: 'female',
    workerType: 'fullTime',
    studentType: 'partTime',
    // Hidden for persons older than 15
    schoolType: null,
    // Hidden, the occupation is deduced from the worker and student types
    occupation: null,
    // Hidden, the person is not on parental or sick leave
    workerTypeBeforeLeave: null,
    educationalAttainment: 'bachelorOrHigher',
    drivingLicenseOwnership: 'yes',
    carSharingMember: 'yes',
    transitPasses: ['transitPass'],
    workPlaceType: 'hybrid',
    // Hidden, the person is not on parental or sick leave
    workPlaceTypeBeforeLeave: null,
    schoolPlaceType: 'hybrid',
    usualWorkPlace: { name: 'Hôtel du Parlement' },
    usualSchoolPlace: { name: 'Université Laval' },
    travelToWorkDays: ['no'],
    remoteWorkDays: ['no']
};

// Long distance trips in the last year, to show the frequency questions
const longDistanceSection: commonUITestsHelpers.LongDistanceSection = {
    madeLongDistanceTripsInLastYear: 'yes',
    frequencyMayAugust: '01_03',
    frequencyJanuaryApril: '00_00',
    frequencySeptemberDecember: '01_03'
};

// No long distance trip in the reference period, so the journeys section is skipped
const travelerIdentificationSection: commonUITestsHelpers.TravelerIdentificationSection = {
    interviewablePersonsCount: 1,
    personsWithTrips: []
};

// All optional questions are answered
const endSection: commonUITestsHelpers.EndSection = {
    householdOwnership: 'tenant',
    householdIncome: '100000_149999',
    wouldLikeToParticipateInOtherSurveysChaireMobilite: 'yes',
    wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail: 'test@test.com',
    householdCommentsOnSurvey: 'Test comment',
    householdPluginHybridCarNumber: '0',
    householdElectricCarNumber: '1',
    endInterestOfTheSurvey: 75,
    endTimeSpentAnswering: '15',
    endDurationOfTheSurvey: 50,
    endDifficultyOfTheSurvey: 25,
    endBurdenOfTheSurvey: 25,
    endConsideredAbandoningSurvey: 'no'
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
commonUITestsHelpers.fillHouseholdSectionTests({ context, householdMembers: [person] });

/********** Tests longDistance section **********/
commonUITestsHelpers.fillLongDistanceSectionTests({ context, longDistanceSection });

/********** Tests travelerIdentification section **********/
// The journeys section is skipped, the next section is end
commonUITestsHelpers.fillTravelerIdentificationSectionTests({
    context,
    travelerIdentificationSection,
    nextPageUrl: '/survey/end'
});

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
