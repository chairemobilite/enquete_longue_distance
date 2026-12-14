import i18n from 'chaire-lib-frontend/lib/config/i18n.config';
import { I18nData } from 'evolution-common/lib/services/questionnaire/types';
import { TFunction } from 'i18next';
import { getFormattedDate } from 'evolution-frontend/lib/services/display/frontendHelper';
import { getResponse } from 'evolution-common/lib/utils/helpers';
import * as odHelpers from 'evolution-common/lib/services/odSurvey/helpers';
import { getInterviewableLongDistancePersons, getInterviewDateRange, LongDistanceJourney } from './commonHelpers';

/**
 * Get a label function for a widget of a journey, with the journey date.
 * @param translationKey The translation key of the label
 * @param getAdditionalLabelOptions Function returning additional options for
 * the translation of the label.
 */
const labelWithJourneyDateRange =
    (translationKey: string): I18nData =>
        (t: TFunction, interview, path) => {
            const [startDate, endDate] = getInterviewDateRange(interview);
            const activePerson = odHelpers.getActivePerson({ interview });
            const hhMembers16Plus = getInterviewableLongDistancePersons(interview);

            return t(translationKey, {
                count: hhMembers16Plus.length,
                nickname: activePerson !== null ? odHelpers.getPersonIdentificationString({ person: activePerson, t }) : '',
                startDate: getFormattedDate(startDate, { withRelative: false, locale: i18n.language }),
                endDate: getFormattedDate(endDate, { withRelative: false, locale: i18n.language })
            });
        };

// Custom because of the presence of the journey date and of the common trip reminder in the label
export const personsWithLongDistanceTrips: I18nData = labelWithJourneyDateRange(
    'travelerIdentification:personsWithLongDistanceTripsInDateRange'
);

export const personDidLongDistanceTripsSizeOne: I18nData = labelWithJourneyDateRange(
    'travelerIdentification:personDidLongDistanceTripsInDateRangeSizeOne'
);

export const journeyIntroTextLabel: I18nData = labelWithJourneyDateRange('travelerIdentification:journeyIntroText');

export const journeysIntroLabel: I18nData = labelWithJourneyDateRange('journeys:journeysIntro');

const labelWithJourneyInfo =
    (translationKey: string): I18nData =>
        (t: TFunction, interview, path) => {
            const journeyContext = odHelpers.getJourneyContextFromPath({ interview, path });
            if (journeyContext === null) {
                throw new Error('labelWithJourneyInfo: no journey context found');
            }

            // FIXME Need to add journeyStartDate, journeyEndDate and
            // mainPlaceName when they are available, maybe a count for single/multi-days
            return t(translationKey, {
                sequence: journeyContext.journey._sequence,
                mainPlaceName: 'placeholder place',
                journeyStartDate: getFormattedDate('2026-12-09', { withRelative: false, locale: i18n.language }),
                journeyEndDate: getFormattedDate('2026-12-09', { withRelative: false, locale: i18n.language })
            });
        };

export const journeyTitleLabel: I18nData = labelWithJourneyInfo('journeys:journeyTitle');

export const journeyDeleteConfirm: I18nData = labelWithJourneyInfo('journeys:journeyDeleteConfirm');

export const journeyModeWithSequenceLabel: I18nData = (t: TFunction, interview, path) => {
    const currentMode = getResponse(interview, path, {}, '../') as Record<string, unknown>;
    const currentSequence = currentMode._sequence;

    return t('journeyModes:journeyMode', {
        count: currentSequence || 0
    });
};

export const journeyRepetitionLabel: I18nData = labelWithJourneyDateRange('journeyModes:journeyIsRepeated');

export const visitedPlaceIntroLabel: I18nData = (t: TFunction, interview, path) => {
    const journeyContext = odHelpers.getJourneyContextFromPath({ interview, path });
    if (journeyContext === null) {
        throw new Error('visitedPlaceIntroLabel: journey context not found');
    }
    const activePerson = odHelpers.getActivePerson({ interview });
    const hhMembers16Plus = getInterviewableLongDistancePersons(interview);

    return t('journeyPlaces:visitedPlaceIntroText', {
        context: (journeyContext.journey as LongDistanceJourney).structure,
        count: hhMembers16Plus.length,
        nickname: activePerson !== null ? odHelpers.getPersonIdentificationString({ person: activePerson, t }) : ''
    });
};
