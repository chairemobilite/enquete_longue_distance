import { test, expect } from '@playwright/test';
import knex from 'chaire-lib-backend/lib/config/shared/db.config';
import * as testHelpers from 'evolution-frontend/tests/ui-testing/testHelpers';

/*
 * Common UI tests helpers, one function per section of the survey.
 *
 * Each section is described by a typed object. For each question, the value
 * to answer is set in the object. When a value is `null`, the question is
 * expected to be hidden and its visibility is tested instead. This makes it
 * easy to create unique test cases by changing only a few values.
 *
 * Adapted from the od_nationale_quebec survey UI tests.
 */

// Function to run in the `afterAll` hook to delete the participant interview, to allow retries to reset the state to its original value
export const deleteParticipantInterview = async (accessCode: string) => {
    try {
        // Delete the participant interview with the access code
        await knex('sv_participants').del().whereILike('username', `${accessCode}-%`);
    } catch (error) {
        console.error(`Error deleting participant with access code ${accessCode}`, error);
    }
};

/********** Types **********/

export type YesNo = 'yes' | 'no';
export type YesNoDontKnow = 'yes' | 'no' | 'dontKnow';

export type HomeSection = {
    acceptToBeContactedForHelp: YesNo;
    // Null when the participant does not accept to be contacted
    contactEmail: string | null;
    // Null when the participant does not accept to be contacted
    phoneNumber: string | null;
    // When null, the address fields are not filled, only their visibility is tested (for example, when they are pre-filled)
    address: {
        address: string;
        city: string;
        postalCode: string;
    } | null;
    householdSize: number;
    carNumber: number;
    bicycleNumber: number;
    // Null when there are no bicycles in the household
    electricBicycleNumber: number | null;
    // Null when the household size is 1
    atLeastOnePersonWithDisability: string | null;
};

export type HouseholdMember = {
    personIndex: number;
    // Null when the household size is 1
    nickname: string | null;
    age: number;
    // Null when the household size is greater than 1 and nobody in the household has a disability
    hasDisability: string | null;
    // Null when the person is younger than 5
    sexAssignedAtBirth: string | null;
    // Null unless the sex assigned at birth is 'preferNotToAnswer'
    gender: string | null;
    // Null when the person is younger than 14
    workerType: string | null;
    // Null when the person is younger than 16
    studentType: string | null;
    // Null unless the person is 15 or younger
    schoolType: string | null;
    // Null when the occupation is deduced from the worker and student types
    occupation: string | null;
    // Null unless the occupation is 'parentalOrSickLeave'
    workerTypeBeforeLeave: string | null;
    // Null when the person is younger than 15
    educationalAttainment: string | null;
    // Null when the person is younger than 16
    drivingLicenseOwnership: YesNoDontKnow | null;
    // Null when the person does not have a driving license
    carSharingMember: YesNoDontKnow | null;
    // Null when the person is younger than 6
    transitPasses: string[] | null;
    // Null when the person is not a worker
    workPlaceType: string | null;
    // Null unless the person is on parental or sick leave
    workPlaceTypeBeforeLeave: string | null;
    // Null when the person is not a student
    schoolPlaceType: string | null;
    // Null when the person does not have a usual work place
    usualWorkPlace: { name: string } | null;
    // Null when the person does not have a usual school place
    usualSchoolPlace: { name: string } | null;
    // Null when the person is not a worker
    travelToWorkDays: string[] | null;
    // Null when the person does not work remotely
    remoteWorkDays: string[] | null;
};

export type LongDistanceSection = {
    madeLongDistanceTripsInLastYear: YesNoDontKnow;
    // The frequencies are null when no long distance trips were made in the last year
    frequencyMayAugust: string | null;
    frequencyJanuaryApril: string | null;
    frequencySeptemberDecember: string | null;
};

export type TravelerIdentificationSection = {
    // Number of household members of interviewable age (16 or older): with one, the yes/no question is asked, otherwise the persons checkbox
    interviewablePersonsCount: number;
    // Persons who made long distance trips in the period (e.g., '${personId[0]}'), empty if nobody did
    personsWithTrips: string[];
};

export type JourneyMode = {
    mode: string;
    // When 'yes', an additional mode is added, so it must be 'no' for the last mode
    otherModeUsed: YesNo;
};

export type Journey = {
    // Date in the 'YYYY-MM-DD' format, must be in the date picker range
    departureDate: string;
    departurePeriod: string;
    structure: 'singleDay' | 'multiDaySamePlace' | 'multiDaySplit';
    // Null when the journey is a single day (hidden, with a default value of 0)
    overnightCount: number | null;
    activity: string;
    // Null when the household size is 1
    householdMembersInJourney: number | null;
    // Only one visited place is entered, additional places of multiDaySplit journeys are not supported
    visitedPlace: { name: string };
    modes: JourneyMode[];
    isRepeated: YesNo;
    // Null when the journey is not repeated
    repeatedCount: number | null;
};

export type JourneysSection = {
    // The journeys of the active person, in the order they are added
    journeys: Journey[];
};

export type EndSection = {
    householdOwnership: string;
    householdIncome: string;
    wouldLikeToParticipateInOtherSurveysChaireMobilite: YesNo;
    // Null when the participant does not want to participate in other surveys
    wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail: string | null;
    // The next questions are optional: when undefined, they are left unanswered and only their visibility is tested
    householdCommentsOnSurvey?: string;
    // Null when the household has no car
    householdPluginHybridCarNumber?: string | null;
    // Null when the household has no car
    householdElectricCarNumber?: string | null;
    endInterestOfTheSurvey?: number;
    endTimeSpentAnswering?: string;
    endDurationOfTheSurvey?: number;
    endDifficultyOfTheSurvey?: number;
    endBurdenOfTheSurvey?: number;
    endConsideredAbandoningSurvey?: YesNoDontKnow;
};

export type HomeTestParameters = testHelpers.CommonTestParameters & { homeSection: HomeSection };
export type HouseholdTestParameters = testHelpers.CommonTestParameters & { householdMembers: HouseholdMember[] };
export type LongDistanceTestParameters = testHelpers.CommonTestParameters & {
    longDistanceSection: LongDistanceSection;
};
export type TravelerIdentificationTestParameters = testHelpers.CommonTestParameters & {
    travelerIdentificationSection: TravelerIdentificationSection;
    // Url of the section expected after this one
    nextPageUrl: string;
};
export type JourneysTestParameters = testHelpers.CommonTestParameters & { journeysSection: JourneysSection };
export type EndTestParameters = testHelpers.CommonTestParameters & { endSection: EndSection };

/********** Tests home section **********/
export const fillHomeSectionTests = ({ context, homeSection }: HomeTestParameters) => {
    // Verify the home navigation is active
    testHelpers.verifyNavBarButtonStatus({ context, buttonText: 'home', buttonStatus: 'active', isDisabled: false });

    // Test string widget accessCode with conditional accessCodeIsSetCustomConditional
    /* @link file://./../src/survey/common/customConditionals.ts */
    testHelpers.inputVisibleTest({ context, path: 'accessCode', isVisible: false });

    // Test radio widget acceptToBeContactedForHelp with choices yesNo
    /* @link file://./../src/survey/common/choices.tsx */
    testHelpers.inputRadioTest({
        context,
        path: 'acceptToBeContactedForHelp',
        value: homeSection.acceptToBeContactedForHelp
    });

    // Test contact widgets with conditional acceptsToBeContactedForHelp
    /* @link file://./../src/survey/common/conditionals.tsx */
    if (homeSection.acceptToBeContactedForHelp === 'yes') {
        // Test infotext widget contactInformationIntro
        testHelpers.waitTextVisible({ context, text: 'Please enter the email or phone number to get in contact' });
    }
    if (homeSection.contactEmail === null) {
        testHelpers.inputVisibleTest({ context, path: 'contactEmail', isVisible: false });
    } else {
        testHelpers.inputStringTest({ context, path: 'contactEmail', value: homeSection.contactEmail });
    }
    if (homeSection.phoneNumber === null) {
        testHelpers.inputVisibleTest({ context, path: 'phoneNumber', isVisible: false });
    } else {
        testHelpers.inputStringTest({ context, path: 'phoneNumber', value: homeSection.phoneNumber });
    }

    if (homeSection.address === null) {
        // Test visibility of address inputs, without filling any values
        testHelpers.inputVisibleTest({ context, path: 'home.address', isVisible: true });
        testHelpers.inputVisibleTest({ context, path: 'home.city', isVisible: true });
        testHelpers.inputVisibleTest({ context, path: 'home.postalCode', isVisible: true });
    } else {
        // Test string widgets home_address, home_city and home_postalCode
        testHelpers.inputStringTest({ context, path: 'home.address', value: homeSection.address.address });
        testHelpers.inputStringTest({ context, path: 'home.city', value: homeSection.address.city });
        testHelpers.inputStringTest({ context, path: 'home.postalCode', value: homeSection.address.postalCode });
    }

    // Test string widgets home_region and home_country, hidden with Québec and Canada as default values
    /* @link file://./../src/survey/common/customConditionals.ts */
    testHelpers.inputVisibleTest({ context, path: 'home.region', isVisible: false });
    testHelpers.inputVisibleTest({ context, path: 'home.country', isVisible: false });

    // Test custom widget home_geography, only when the address was entered
    if (homeSection.address !== null) {
        testHelpers.inputMapFindPlaceTest({ context, path: 'home.geography' });
    }

    // Test radionumber widgets household_size, household_carNumber and household_bicycleNumber
    testHelpers.inputRadioTest({ context, path: 'household.size', value: String(homeSection.householdSize) });
    testHelpers.inputRadioTest({ context, path: 'household.carNumber', value: String(homeSection.carNumber) });
    testHelpers.inputRadioTest({
        context,
        path: 'household.bicycleNumber',
        value: String(homeSection.bicycleNumber)
    });

    // Test radionumber widget household_electricBicycleNumber with conditional hasHouseholdBicycleConditional
    /* @link file://./../src/survey/common/conditionals.tsx */
    if (homeSection.electricBicycleNumber === null) {
        testHelpers.inputVisibleTest({ context, path: 'household.electricBicycleNumber', isVisible: false });
    } else {
        testHelpers.inputRadioTest({
            context,
            path: 'household.electricBicycleNumber',
            value: String(homeSection.electricBicycleNumber)
        });
    }

    // Test radio widget household_atLeastOnePersonWithDisability with conditional hasHouseholdSize2OrMoreConditional
    /* @link file://./../src/survey/common/conditionals.tsx */
    if (homeSection.atLeastOnePersonWithDisability === null) {
        testHelpers.inputVisibleTest({ context, path: 'household.atLeastOnePersonWithDisability', isVisible: false });
    } else {
        testHelpers.inputRadioTest({
            context,
            path: 'household.atLeastOnePersonWithDisability',
            value: homeSection.atLeastOnePersonWithDisability
        });
    }

    // Test nextbutton widget home_save
    testHelpers.inputNextButtonTest({ context, text: 'Save and continue', nextPageUrl: '/survey/household' });

    // Verify the home navigation is completed
    testHelpers.verifyNavBarButtonStatus({ context, buttonText: 'home', buttonStatus: 'completed', isDisabled: false });
};

/********** Tests household section **********/
// Test a radio question, or that it is hidden if the value is null
const radioOrHiddenTest = ({
    context,
    path,
    value
}: testHelpers.CommonTestParameters & { path: string; value: string | null }) => {
    if (value === null) {
        testHelpers.inputVisibleTest({ context, path, isVisible: false });
    } else {
        testHelpers.inputRadioTest({ context, path, value });
    }
};

// Test an optional radio question: answered with the value, hidden if null, visible but unanswered if undefined
const optionalRadioOrHiddenTest = ({
    context,
    path,
    value
}: testHelpers.CommonTestParameters & { path: string; value: string | null | undefined }) => {
    if (value === undefined) {
        testHelpers.inputVisibleTest({ context, path, isVisible: true });
    } else {
        radioOrHiddenTest({ context, path, value });
    }
};

// Test a checkbox question, or that it is hidden if the values are null
const checkboxOrHiddenTest = ({
    context,
    path,
    values
}: testHelpers.CommonTestParameters & { path: string; values: string[] | null }) => {
    if (values === null) {
        testHelpers.inputVisibleTest({ context, path, isVisible: false });
    } else {
        testHelpers.inputCheckboxTest({ context, path, values });
    }
};

// Test a usual place (name and geography), or that it is hidden if the place is null
const usualPlaceOrHiddenTest = ({
    context,
    path,
    place
}: testHelpers.CommonTestParameters & { path: string; place: { name: string } | null }) => {
    if (place === null) {
        testHelpers.inputVisibleTest({ context, path: `${path}.name`, isVisible: false });
        testHelpers.inputVisibleTest({ context, path: `${path}.geography`, isVisible: false });
    } else {
        testHelpers.inputStringTest({ context, path: `${path}.name`, value: place.name });
        testHelpers.inputMapFindPlaceTest({ context, path: `${path}.geography` });
    }
};

export const fillHouseholdSectionTests = ({ context, householdMembers }: HouseholdTestParameters) => {
    // Verify the household navigation is active
    testHelpers.verifyNavBarButtonStatus({
        context,
        buttonText: 'household',
        buttonStatus: 'active',
        isDisabled: false
    });

    // Test group widget householdMembers
    testHelpers.waitTextVisible({ context, text: 'Household members' });

    householdMembers.forEach((person: HouseholdMember) => {
        // Build a string for personId (e.g., "${personId[0]}") using a template literal to avoid immediate interpolation
        const personPath = `household.persons.\${personId[${person.personIndex}]}`;

        // Test number widget personAge
        testHelpers.inputStringTest({ context, path: `${personPath}.age`, value: person.age.toString() });

        // Test string widget personNickname with conditional hasPersonCount2OrMoreCustomConditional
        /* @link file://./../src/survey/common/customConditionals.ts */
        if (person.nickname === null) {
            testHelpers.inputVisibleTest({ context, path: `${personPath}.nickname`, isVisible: false });
        } else {
            testHelpers.inputStringTest({ context, path: `${personPath}.nickname`, value: person.nickname });
        }

        // Test radio widget personHasDisability with conditional hasOnePersonWithDisabilityOrHhSize1CustomConditional
        /* @link file://./../src/survey/common/customConditionals.ts */
        radioOrHiddenTest({ context, path: `${personPath}.hasDisability`, value: person.hasDisability });

        // Test radio widget personSexAssignedAtBirth with conditional ifAge5orMoreConditional
        radioOrHiddenTest({ context, path: `${personPath}.sexAssignedAtBirth`, value: person.sexAssignedAtBirth });

        // Test radio widget personGender with conditional hasPreferNotToAnswerToSexAssignedConditional
        /* @link file://./../src/survey/common/conditionals.tsx */
        radioOrHiddenTest({ context, path: `${personPath}.gender`, value: person.gender });

        // Test radio widget personWorkerType with conditional ifAge14orMoreConditional
        radioOrHiddenTest({ context, path: `${personPath}.workerType`, value: person.workerType });

        // Test radio widget personStudentType with conditional ifAge16OrMoreConditional
        radioOrHiddenTest({ context, path: `${personPath}.studentType`, value: person.studentType });

        // Test radio widget personSchoolType with conditional ifAge15OrLessConditional
        radioOrHiddenTest({ context, path: `${personPath}.schoolType`, value: person.schoolType });

        // Test radio widget personOccupation with conditional personOccupationCustomConditional
        /* @link file://./../src/survey/common/customConditionals.ts */
        radioOrHiddenTest({ context, path: `${personPath}.occupation`, value: person.occupation });

        // Test radio widget personWorkerTypeBeforeLeave with conditional parentalOrSickLeaveConditional
        radioOrHiddenTest({
            context,
            path: `${personPath}.workerTypeBeforeLeave`,
            value: person.workerTypeBeforeLeave
        });

        // Test radio widget personEducationalAttainment with conditional ifAge15OrMoreConditional
        radioOrHiddenTest({
            context,
            path: `${personPath}.educationalAttainment`,
            value: person.educationalAttainment
        });

        // Test radio widget personDrivingLicenseOwnership with conditional ifAge16OrMoreConditional
        radioOrHiddenTest({
            context,
            path: `${personPath}.drivingLicenseOwnership`,
            value: person.drivingLicenseOwnership
        });

        // Test radio widget personCarSharingMember with conditional hasDrivingLicenseConditional
        radioOrHiddenTest({ context, path: `${personPath}.carSharingMember`, value: person.carSharingMember });

        // Test checkbox widget personTransitPasses with conditional ifAge6OrMoreConditional
        checkboxOrHiddenTest({ context, path: `${personPath}.transitPasses`, values: person.transitPasses });

        // Test radio widget personWorkPlaceType with conditional isWorkerConditional
        radioOrHiddenTest({ context, path: `${personPath}.workPlaceType`, value: person.workPlaceType });

        // Test radio widget personWorkPlaceTypeBeforeLeave with conditional wasWorkerBeforeLeaveConditional
        radioOrHiddenTest({
            context,
            path: `${personPath}.workPlaceTypeBeforeLeave`,
            value: person.workPlaceTypeBeforeLeave
        });

        // Test radio widget personSchoolPlaceType with conditional isStudentConditional
        radioOrHiddenTest({ context, path: `${personPath}.schoolPlaceType`, value: person.schoolPlaceType });

        // Test widgets personUsualWorkPlaceName and personUsualWorkPlaceGeography with conditional hasWorkingLocationConditional
        usualPlaceOrHiddenTest({ context, path: `${personPath}.usualWorkPlace`, place: person.usualWorkPlace });

        // Test widgets personUsualSchoolPlaceName and personUsualSchoolPlaceGeography with conditional personUsualSchoolPlaceNameCustomConditional
        usualPlaceOrHiddenTest({ context, path: `${personPath}.usualSchoolPlace`, place: person.usualSchoolPlace });

        // Test checkbox widget personTravelToWorkDays with conditional isWorkerConditional
        checkboxOrHiddenTest({ context, path: `${personPath}.travelToWorkDays`, values: person.travelToWorkDays });

        // Test checkbox widget personRemoteWorkDays with conditional personRemoteWorkDaysConditional
        checkboxOrHiddenTest({ context, path: `${personPath}.remoteWorkDays`, values: person.remoteWorkDays });
    });

    // Test nextbutton widget household_save
    testHelpers.inputNextButtonTest({ context, text: 'Save and continue', nextPageUrl: '/survey/longDistance' });

    // Verify the household navigation is completed and still active, since longDistance is a child section of household
    testHelpers.verifyNavBarButtonStatus({
        context,
        buttonText: 'household',
        buttonStatus: 'activeAndCompleted',
        isDisabled: false
    });
};

/********** Tests longDistance section **********/
export const fillLongDistanceSectionTests = ({ context, longDistanceSection }: LongDistanceTestParameters) => {
    // Test radio widget householdMadeLongDistanceTripsInLastYear with choices yesNoDontKnow
    testHelpers.inputRadioTest({
        context,
        path: 'household.madeLongDistanceTripsInLastYear',
        value: longDistanceSection.madeLongDistanceTripsInLastYear
    });

    // Test radio widgets for the frequency of long distance trips, with conditional madeLongDistanceTripsConditional
    /* @link file://./../src/survey/common/conditionals.tsx */
    radioOrHiddenTest({
        context,
        path: 'household.longDistanceTripsMayAugust',
        value: longDistanceSection.frequencyMayAugust
    });
    radioOrHiddenTest({
        context,
        path: 'household.longDistanceTripsJanuaryApril',
        value: longDistanceSection.frequencyJanuaryApril
    });
    radioOrHiddenTest({
        context,
        path: 'household.longDistanceTripsSeptemberDecember',
        value: longDistanceSection.frequencySeptemberDecember
    });

    // Test nextbutton widget buttonCompleteLongDistanceSection
    testHelpers.inputNextButtonTest({ context, text: 'Continue', nextPageUrl: '/survey/travelerIdentification' });
};

/********** Tests travelerIdentification section **********/
export const fillTravelerIdentificationSectionTests = ({
    context,
    travelerIdentificationSection,
    nextPageUrl
}: TravelerIdentificationTestParameters) => {
    const { interviewablePersonsCount, personsWithTrips } = travelerIdentificationSection;

    // Test infotext widget journeyIntroText
    testHelpers.waitTextVisible({ context, text: 'The following questions relate to the' });

    if (interviewablePersonsCount === 1) {
        // Test radio widget personDidLongDistanceTripsInDateRangeSizeOne with conditional hhMembers16PlusSizeOneCustomConditional
        /* @link file://./../src/survey/common/customConditionals.ts */
        testHelpers.inputRadioTest({
            context,
            path: 'household.personDidLongDistanceTripsInDateRangeSizeOne',
            value: personsWithTrips.length > 0 ? 'yes' : 'no'
        });
        testHelpers.inputVisibleTest({
            context,
            path: 'household.personsWithLongDistanceTripsInDateRange',
            isVisible: false
        });
    } else {
        // Test checkbox widget personsWithLongDistanceTripsInDateRange with conditional hhMembers16PlusSizeMoreThanOneCustomConditional
        /* @link file://./../src/survey/common/customConditionals.ts */
        testHelpers.inputVisibleTest({
            context,
            path: 'household.personDidLongDistanceTripsInDateRangeSizeOne',
            isVisible: false
        });
        testHelpers.inputCheckboxTest({
            context,
            path: 'household.personsWithLongDistanceTripsInDateRange',
            values: personsWithTrips.length > 0 ? personsWithTrips : ['none']
        });
    }

    // Test nextbutton widget buttonCompleteTravelerIdentification
    testHelpers.inputNextButtonTest({ context, text: 'Continue', nextPageUrl });
};

/********** Tests journeys section **********/

// Path of the active journey, the ids are replaced by the object detector when running the tests
const activeJourneyPath = 'household.persons.${activePersonId}.journeys.${activeJourneyId}';

const fillJourneyStructureSectionTests = ({
    context,
    journey,
    journeyIndex
}: testHelpers.CommonTestParameters & { journey: Journey; journeyIndex: number }) => {
    // Test infotext widget journeyEditTitle
    testHelpers.waitTextVisible({ context, text: `Long distance journey #${journeyIndex + 1}` });

    // Test datepicker widget journeyDepartureDate
    testHelpers.inputDatePickerTest({
        context,
        path: `${activeJourneyPath}.departureDate`,
        value: journey.departureDate
    });

    // Test radio widget journeyDeparturePeriod with choices departurePeriodsChoices
    testHelpers.inputRadioTest({
        context,
        path: `${activeJourneyPath}.departurePeriod`,
        value: journey.departurePeriod
    });

    // Test radio widget journeyStructure with choices journeyStructureChoices
    testHelpers.inputRadioTest({ context, path: `${activeJourneyPath}.structure`, value: journey.structure });

    // Test number widget journeyNightsAway with conditional journeyHasNightsAwayFromHomeWithDefaultValueCustomConditional
    /* @link file://./../src/survey/common/customConditionals.ts */
    if (journey.overnightCount === null) {
        testHelpers.inputVisibleTest({ context, path: `${activeJourneyPath}.overnightCount`, isVisible: false });
    } else {
        testHelpers.inputStringTest({
            context,
            path: `${activeJourneyPath}.overnightCount`,
            value: journey.overnightCount.toString()
        });
    }

    // Test nextbutton widget ButtonCompleteJourneyStructure
    testHelpers.inputNextButtonTest({ context, text: 'Continue', nextPageUrl: '/survey/journeyPlaces' });
};

const fillJourneyPlacesSectionTests = ({
    context,
    journey
}: testHelpers.CommonTestParameters & { journey: Journey }) => {
    const visitedPlacePath = `${activeJourneyPath}.visitedPlaces.\${activeJourneyVisitedPlaceId[0]}`;

    // Test radio widget journeyActivity with choices longDistanceActivityCustomChoices
    testHelpers.inputRadioTest({ context, path: `${activeJourneyPath}.activity`, value: journey.activity });

    // Test radionumber widget householdMembersInJourney with conditional hasHouseholdSize2OrMoreConditional
    /* @link file://./../src/survey/common/conditionals.tsx */
    radioOrHiddenTest({
        context,
        path: `${activeJourneyPath}.householdMembersInJourney`,
        value: journey.householdMembersInJourney === null ? null : journey.householdMembersInJourney.toString()
    });

    // Test radio widget visitedPlaceActivity, always hidden: its conditional
    // activityFromJourneyCustomConditional returns `[false, journey.activity]`,
    // so the question is never shown and the visited place's activity is set
    // to the journey's activity (answered in the journeyActivity question above)
    /* @link file://./../src/survey/common/customConditionals.ts */
    testHelpers.inputVisibleTest({ context, path: `${visitedPlacePath}.activity`, isVisible: false });

    // Test widgets visitedPlaceName and visitedPlaceGeography with conditional journeyActivityIsSet
    /* @link file://./../src/survey/common/conditionals.tsx */
    usualPlaceOrHiddenTest({ context, path: visitedPlacePath, place: journey.visitedPlace });

    // Test nextbutton widget ButtonCompleteJourneyPlaces
    testHelpers.inputNextButtonTest({ context, text: 'Continue', nextPageUrl: '/survey/journeyModes' });
};

const fillJourneyModesSectionTests = ({
    context,
    journey,
    journeyIndex
}: testHelpers.CommonTestParameters & { journey: Journey; journeyIndex: number }) => {
    journey.modes.forEach((journeyMode, modeIndex) => {
        const modePath = `${activeJourneyPath}.modes.\${activeJourneyModeId[${modeIndex}]}`;

        // Test radio widget journeyMode with choices longDistanceModeOfTransportCustomChoices
        testHelpers.inputRadioTest({ context, path: `${modePath}.mode`, value: journeyMode.mode });

        // Test radio widget journeyOtherModesUsed with choices yesNo
        testHelpers.inputRadioTest({ context, path: `${modePath}.otherModeUsed`, value: journeyMode.otherModeUsed });

        // Add the next mode with the group's add button, only shown when another mode was used
        if (modeIndex < journey.modes.length - 1) {
            test(`Add an additional mode of transport for journey ${journeyIndex + 1} - ${modeIndex + 1}`, async () => {
                const addButton = context.page.getByRole('button', { name: 'Add an additional mode of transport' });
                await addButton.scrollIntoViewIfNeeded();
                await addButton.click();
                // The button is hidden until the new mode's otherModeUsed question is answered
                await expect(addButton).toBeHidden();
            });
        }
    });

    // Test radio widget journeyIsRepeated with choices yesNoRepetition
    testHelpers.inputRadioTest({ context, path: `${activeJourneyPath}.isRepeated`, value: journey.isRepeated });

    // Test number widget journeyRepeatedCount with conditional wasJourneyRepeated
    /* @link file://./../src/survey/common/conditionals.tsx */
    if (journey.repeatedCount === null) {
        testHelpers.inputVisibleTest({ context, path: `${activeJourneyPath}.repeatedCount`, isVisible: false });
    } else {
        testHelpers.inputStringTest({
            context,
            path: `${activeJourneyPath}.repeatedCount`,
            value: journey.repeatedCount.toString()
        });
    }

    // Test nextbutton widget ButtonCompleteJourneyModes, which goes back to the journeys list
    testHelpers.inputNextButtonTest({ context, text: 'Complete this trip', nextPageUrl: '/survey/journeys' });
};

export const fillJourneysSectionTests = ({ context, journeysSection }: JourneysTestParameters) => {
    // FIXME Verify the journeys navigation is active, but not completed. It is
    // currently shown as completed before any journey is added, because the
    // journeys section config has no `completionConditional`, only an
    // `isSectionCompleted`, which is not used by the navigation menu
    /* @link file://./../src/survey/sections/journeys/sectionConfigs.ts */

    // Test infotext widget journeysIntro
    testHelpers.waitTextVisible({ context, text: 'We will ask you to localize the places' });

    journeysSection.journeys.forEach((journey, journeyIndex) => {
        // Test button widget journeyAdd, which goes to the first section of the new journey
        testHelpers.inputNextButtonTest({
            context,
            text: 'Add the next trip more than 40km from home',
            nextPageUrl: '/survey/journeyStructure'
        });

        fillJourneyStructureSectionTests({ context, journey, journeyIndex });
        fillJourneyPlacesSectionTests({ context, journey });
        fillJourneyModesSectionTests({ context, journey, journeyIndex });

        // Test infotext widget journeyTitle, the completed journey is listed with its visited place
        testHelpers.waitTextVisible({
            context,
            text: `Long distance trip ${journeyIndex + 1} • ${journey.visitedPlace.name}`
        });
    });

    // Test nextbutton widget buttonCompleteJourneys with conditional hasAtLeastOneJourneyCustomConditional
    /* @link file://./../src/survey/common/customConditionals.ts */
    testHelpers.inputNextButtonTest({
        context,
        text: 'All journeys more than 40km from home have been added',
        nextPageUrl: '/survey/end'
    });

    // Verify the journeys navigation is completed
    testHelpers.verifyNavBarButtonStatus({
        context,
        buttonText: 'journeys',
        buttonStatus: 'completed',
        isDisabled: false
    });
};

/********** Tests end section **********/
export const fillEndSectionTests = ({ context, endSection }: EndTestParameters) => {
    // Verify the end navigation is active
    testHelpers.verifyNavBarButtonStatus({ context, buttonText: 'end', buttonStatus: 'active', isDisabled: false });

    // Test radio widget householdOwnership with choices householdOwnershipChoices
    testHelpers.inputRadioTest({ context, path: 'household.ownership', value: endSection.householdOwnership });

    // Test select widget householdIncome with choices householdIncomeChoices
    testHelpers.inputSelectTest({ context, path: 'household.income', value: endSection.householdIncome });

    // Test radio widget wouldLikeToParticipateInOtherSurveysChaireMobilite with choices yesNo
    testHelpers.inputRadioTest({
        context,
        path: 'end.wouldLikeToParticipateInOtherSurveysChaireMobilite',
        value: endSection.wouldLikeToParticipateInOtherSurveysChaireMobilite
    });

    // Test string widget wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail with conditional wantToParticipateInOtherSurveysChaireMobiliteConditional
    /* @link file://./../src/survey/common/conditionals.tsx */
    if (endSection.wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail === null) {
        testHelpers.inputVisibleTest({
            context,
            path: 'end.wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail',
            isVisible: false
        });
    } else {
        testHelpers.inputStringTest({
            context,
            path: 'end.wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail',
            value: endSection.wouldLikeToParticipateInOtherSurveysChaireMobiliteContactEmail
        });
    }

    // Test text widget householdCommentsOnSurvey
    if (endSection.householdCommentsOnSurvey === undefined) {
        testHelpers.inputVisibleTest({ context, path: 'end.commentsOnSurvey', isVisible: true });
    } else {
        testHelpers.inputStringTest({
            context,
            path: 'end.commentsOnSurvey',
            value: endSection.householdCommentsOnSurvey
        });
    }

    // Test infotext widget optionalIntroText
    testHelpers.waitTextVisible({ context, text: 'You can complete the interview without answering them.' });

    // Test radionumber widgets householdPluginHybridCarNumber and householdElectricCarNumber with conditional householdHasCars
    /* @link file://./../src/survey/common/conditionals.tsx */
    optionalRadioOrHiddenTest({
        context,
        path: 'household.pluginHybridCarNumber',
        value: endSection.householdPluginHybridCarNumber
    });
    optionalRadioOrHiddenTest({
        context,
        path: 'household.electricCarNumber',
        value: endSection.householdElectricCarNumber
    });

    // Test range widget endInterestOfTheSurvey
    // FIXME Check visibility of range widgets when undefined, once https://github.com/chairemobilite/evolution/issues/1710 is fixed
    if (endSection.endInterestOfTheSurvey !== undefined) {
        testHelpers.inputRangeTest({
            context,
            path: 'end.interestOfTheSurvey',
            value: endSection.endInterestOfTheSurvey,
            sliderColor: 'red-yellow-green'
        });
    }

    // Test number widget endTimeSpentAnswering
    if (endSection.endTimeSpentAnswering === undefined) {
        testHelpers.inputVisibleTest({ context, path: 'end.timeSpentAnswering', isVisible: true });
    } else {
        testHelpers.inputStringTest({
            context,
            path: 'end.timeSpentAnswering',
            value: endSection.endTimeSpentAnswering
        });
    }

    // Test range widgets endDurationOfTheSurvey, endDifficultyOfTheSurvey and endBurdenOfTheSurvey
    if (endSection.endDurationOfTheSurvey !== undefined) {
        testHelpers.inputRangeTest({
            context,
            path: 'end.durationOfTheSurvey',
            value: endSection.endDurationOfTheSurvey,
            sliderColor: 'green-yellow-red'
        });
    }
    if (endSection.endDifficultyOfTheSurvey !== undefined) {
        testHelpers.inputRangeTest({
            context,
            path: 'end.difficultyOfTheSurvey',
            value: endSection.endDifficultyOfTheSurvey,
            sliderColor: 'green-yellow-red'
        });
    }
    if (endSection.endBurdenOfTheSurvey !== undefined) {
        testHelpers.inputRangeTest({
            context,
            path: 'end.burdenOfTheSurvey',
            value: endSection.endBurdenOfTheSurvey,
            sliderColor: 'green-yellow-red'
        });
    }

    // Test radio widget endConsideredAbandoningSurvey with choices yesNoDontKnow
    if (endSection.endConsideredAbandoningSurvey === undefined) {
        testHelpers.inputVisibleTest({ context, path: 'end.consideredAbandoningSurvey', isVisible: true });
    } else {
        testHelpers.inputRadioTest({
            context,
            path: 'end.consideredAbandoningSurvey',
            value: endSection.endConsideredAbandoningSurvey
        });
    }

    // Test nextbutton widget buttonCompleteInterviewWithCompleteSection
    testHelpers.inputNextButtonTest({ context, text: 'Complete the interview', nextPageUrl: '/survey/completed' });

    // Verify the end navigation is completed
    testHelpers.verifyNavBarButtonStatus({
        context,
        buttonText: 'end',
        buttonStatus: 'activeAndCompleted',
        isDisabled: false
    });
};

/********** Tests completed section **********/
export const fillCompletedSectionTests = ({ context }: testHelpers.CommonTestParameters) => {
    // Test infotext widget completedText
    testHelpers.waitTextVisible({ context, text: 'Thank you for your participation!' });
};
