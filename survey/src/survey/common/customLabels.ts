import i18n from 'chaire-lib-frontend/lib/config/i18n.config';
import { I18nData } from 'evolution-common/lib/services/questionnaire/types';
import { TFunction } from 'i18next';
import { getFormattedDate } from 'evolution-frontend/lib/services/display/frontendHelper';
import { getResponse } from 'evolution-common/lib/utils/helpers';

/**
 * Get a label function for a widget of a journey, with the journey date.
 * @param translationKey The translation key of the label
 * @param getAdditionalLabelOptions Function returning additional options for
 * the translation of the label.
 */
const labelWithJourneyDate =
    (translationKey: string): I18nData =>
        (t: TFunction, interview, path) => {
        // FIXME Determine the interviewed period and put in response._longDistanceTripsDateRange
            const dateRange = getResponse(interview, '_longDistanceTripsDateRange');
            if (!Array.isArray(dateRange)) {
                throw new Error('Invalid date range for interview: ', dateRange);
            }
            const [startDate, endDate] = dateRange;

            return t(translationKey, {
                startDate: getFormattedDate(startDate, { withRelative: false, locale: i18n.language }),
                endDate: getFormattedDate(endDate, { withRelative: false, locale: i18n.language })
            });
        };

// Custom because of the presence of the journey date and of the common trip reminder in the label
export const personsWithLongDistanceTrips: I18nData = labelWithJourneyDate(
    'travelerIdentification:personsWithLongDistanceTripsInDateRange'
);

export const personDidLongDistanceTripsSizeOne: I18nData = labelWithJourneyDate(
    'travelerIdentification:personDidLongDistanceTripsInDateRangeSizeOne'
);

export const journeyIntroTextLabel: I18nData = labelWithJourneyDate('travelerIdentification:journeyIntroText');
