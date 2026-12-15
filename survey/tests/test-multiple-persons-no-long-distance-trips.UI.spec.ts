import { test, Page } from '@playwright/test';
import * as testHelpers from 'evolution-frontend/tests/ui-testing/testHelpers';
import * as surveyTestHelpers from 'evolution-frontend/tests/ui-testing/surveyTestHelpers';
import { SurveyObjectDetector } from 'evolution-frontend/tests/ui-testing/SurveyObjectDetectors';
import * as commonUITestsHelpers from './common-UI-tests-helpers';

/*
 * Household with three persons of 16 years and older (a worker, a retired
 * person and a student) and a young child, without long distance trips in the
 * reference period. The child is not of interviewable age, so is not counted
 * in the traveler identification.
 *
 * Since there is more than one interviewable member, the traveler
 * identification question asks to select the persons who made long distance
 * trips, with a 'none' choice. The 'none' choice is selected, so the journeys
 * section is skipped.
 *
 * The answers are chosen to complement the one person household test: the
 * pre-filled address is kept, the household has no car nor bicycle, nobody
 * has a disability and the optional end questions are left unanswered.
 *
 * See https://github.com/chairemobilite/enquete_longue_distance/issues/9
 */

// The page is set in the `beforeAll` hook
const context: testHelpers.CommonTestParameters['context'] = {
    page: null as unknown as Page,
    objectDetector: new SurveyObjectDetector(),
    widgetTestCounters: {}
};

// Survey credentials, must match a line of the preFilledDataSample.csv file
const postalCode = 'H3B 4W5';
const accessCode = '7357-2222';

/********** Answers for this test case **********/

const homeSection: commonUITestsHelpers.HomeSection = {
    acceptToBeContactedForHelp: 'no',
    // Hidden, the participant does not accept to be contacted
    contactEmail: null,
    phoneNumber: null,
    // Pre-filled address, only the visibility of the fields is tested
    address: null,
    householdSize: 4,
    carNumber: 0,
    bicycleNumber: 0,
    // Hidden, there are no bicycles in the household
    electricBicycleNumber: null,
    atLeastOnePersonWithDisability: 'no'
};

// Full time worker, working on location
const person1: commonUITestsHelpers.HouseholdMember = {
    personIndex: 0,
    nickname: 'Alex',
    age: 45,
    // Hidden, nobody in the household has a disability
    hasDisability: null,
    sexAssignedAtBirth: 'male',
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
    educationalAttainment: 'diplomaBelowBachelor',
    drivingLicenseOwnership: 'yes',
    carSharingMember: 'no',
    transitPasses: ['transitPass'],
    workPlaceType: 'onLocation',
    // Hidden, the person is not on parental or sick leave
    workPlaceTypeBeforeLeave: null,
    // Hidden, the person is not a student
    schoolPlaceType: null,
    usualWorkPlace: { name: 'Place Ville Marie' },
    // Hidden, the person is not a student
    usualSchoolPlace: null,
    travelToWorkDays: ['no'],
    // Hidden, the person does not work remotely
    remoteWorkDays: null
};

// Retired person, neither worker nor student, without a driving license
const person2: commonUITestsHelpers.HouseholdMember = {
    personIndex: 1,
    nickname: 'Camille',
    age: 70,
    // Hidden, nobody in the household has a disability
    hasDisability: null,
    sexAssignedAtBirth: 'female',
    // Hidden, the sex assigned at birth is not 'preferNotToAnswer'
    gender: null,
    workerType: 'no',
    studentType: 'no',
    // Hidden for persons older than 15
    schoolType: null,
    // Asked, the occupation can not be deduced for a person neither worker nor student
    occupation: 'retired',
    // Hidden, the person is not on parental or sick leave
    workerTypeBeforeLeave: null,
    educationalAttainment: 'secondaryEducation',
    drivingLicenseOwnership: 'no',
    // Hidden, the person does not have a driving license
    carSharingMember: null,
    transitPasses: ['tickets'],
    // Work and school questions are hidden, the person is neither worker nor student
    workPlaceType: null,
    workPlaceTypeBeforeLeave: null,
    schoolPlaceType: null,
    usualWorkPlace: null,
    usualSchoolPlace: null,
    travelToWorkDays: null,
    remoteWorkDays: null
};

// Full time student, studying on location
const person3: commonUITestsHelpers.HouseholdMember = {
    personIndex: 2,
    nickname: 'Jordan',
    age: 20,
    // Hidden, nobody in the household has a disability
    hasDisability: null,
    sexAssignedAtBirth: 'male',
    // Hidden, the sex assigned at birth is not 'preferNotToAnswer'
    gender: null,
    workerType: 'no',
    studentType: 'fullTime',
    // Hidden for persons older than 15
    schoolType: null,
    // Hidden, the occupation is deduced from the worker and student types
    occupation: null,
    // Hidden, the person is not on parental or sick leave
    workerTypeBeforeLeave: null,
    educationalAttainment: 'secondaryEducation',
    drivingLicenseOwnership: 'yes',
    carSharingMember: 'no',
    transitPasses: ['transitPass'],
    // Work questions are hidden, the person is not a worker
    workPlaceType: null,
    workPlaceTypeBeforeLeave: null,
    schoolPlaceType: 'onLocation',
    usualWorkPlace: null,
    usualSchoolPlace: { name: 'Université McGill' },
    travelToWorkDays: null,
    remoteWorkDays: null
};

// Young child staying at home, most questions are hidden for persons younger than 5
const person4: commonUITestsHelpers.HouseholdMember = {
    personIndex: 3,
    nickname: 'Charlie',
    age: 3,
    // Hidden, nobody in the household has a disability
    hasDisability: null,
    // Hidden for persons younger than 5
    sexAssignedAtBirth: null,
    gender: null,
    // Hidden for persons younger than 14
    workerType: null,
    // Hidden for persons younger than 16
    studentType: null,
    schoolType: 'atHome',
    // Hidden, the worker and student types are not answered
    occupation: null,
    workerTypeBeforeLeave: null,
    // Hidden for persons younger than 15
    educationalAttainment: null,
    // Hidden for persons younger than 16
    drivingLicenseOwnership: null,
    carSharingMember: null,
    // Hidden for persons younger than 6
    transitPasses: null,
    // Work and school places questions are hidden, the child is neither worker nor enrolled in school
    workPlaceType: null,
    workPlaceTypeBeforeLeave: null,
    schoolPlaceType: null,
    usualWorkPlace: null,
    usualSchoolPlace: null,
    travelToWorkDays: null,
    remoteWorkDays: null
};

// No long distance trips in the last year, the frequency questions are hidden
const longDistanceSection: commonUITestsHelpers.LongDistanceSection = {
    madeLongDistanceTripsInLastYear: 'no',
    frequencyMayAugust: null,
    frequencyJanuaryApril: null,
    frequencySeptemberDecember: null
};

// Nobody made a long distance trip in the reference period, so the journeys section is skipped
const travelerIdentificationSection: commonUITestsHelpers.TravelerIdentificationSection = {
    // The child is not of interviewable age, so only 3 persons are counted
    interviewablePersonsCount: 3,
    personsWithTrips: []
};

// Only the mandatory questions are answered
const endSection: commonUITestsHelpers.EndSection = {
    householdOwnership: 'owner',
    householdIncome: 'refusal',
    wouldLikeToParticipateInOtherSurveysChaireMobilite: 'no',
    // Hidden, the participant does not want to participate in other surveys
    wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail: null,
    // Hidden, the household has no car
    householdPluginHybridCarNumber: null,
    householdElectricCarNumber: null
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
commonUITestsHelpers.fillHouseholdSectionTests({ context, householdMembers: [person1, person2, person3, person4] });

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
