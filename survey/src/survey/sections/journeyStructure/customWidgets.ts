import { TFunction } from 'i18next';
import { defaultConditional } from 'evolution-common/lib/services/widgets/conditionals/defaultConditional';
import * as WidgetConfig from 'evolution-common/lib/services/questionnaire/types';
import * as validations from 'evolution-common/lib/services/widgets/validations/validations';
import * as odSurveyHelpers from 'evolution-common/lib/services/odSurvey/helpers';
import { singleJourneyGroupWidgetsNames } from './widgetsNames';
import { getInterviewDateRange } from '../../common/commonHelpers';

/**
 * Group for a single journey, so that paths of widgets can be relative to the
 * current journey instead of the whole active journey.
 */
export const singleJourneyGroup: WidgetConfig.GroupConfig = {
    type: 'group',
    path: 'household.persons.{_activePersonId}.journeys',
    title: (t: TFunction) => t('journeyStructure:singleJourneyGroup'),
    showTitle: false,
    showGroupedObjectDeleteButton: false, // these buttons are added inside the group object as separate buttons
    showGroupedObjectAddButton: false, // these buttons are added as standalone buttons
    widgets: singleJourneyGroupWidgetsNames,
    filter: (interview, objects) => {
        const activePerson = odSurveyHelpers.getActivePerson({ interview });
        const activeJourney = odSurveyHelpers.getActiveJourney({ interview, person: activePerson });
        if (activeJourney === null) {
            throw new Error('journeyStructure single journey group: Cannot find active journey');
        }
        if (objects[activeJourney._uuid] !== undefined) {
            return { [activeJourney._uuid]: objects[activeJourney._uuid] };
        }
        throw new Error('journeyStructure single journey group: active journey is not part of the object array');
    }
};

export const journeyDepartureDate: WidgetConfig.InputDatePickerType = {
    type: 'question',
    path: 'departureDate',
    inputType: 'datePicker',
    twoColumns: false,
    containsHtml: true,
    label: (t: TFunction) => t('journeyStructure:journeyDepartureDate'),
    conditional: defaultConditional,
    validations: validations.requiredValidation,
    placeholderText: (t: TFunction) => t('journeyStructure:journeyDepartureDateFromHome'),
    locale: { fr: 'fr', en: 'en-CA' },
    minDate: function (interview) {
        // We do not bound minDate to the period range, as the trip may have started earlier, but we do bind to at most one year
        const [startDate] = getInterviewDateRange(interview);
        const minBoundary = new Date(startDate + 'T00:00:00');
        minBoundary.setFullYear(minBoundary.getFullYear() - 1);
        return minBoundary;
    },
    maxDate: function (interview) {
        const [_startDate, endDate] = getInterviewDateRange(interview);
        return new Date(endDate + 'T00:00:00');
    }
};
