import { TFunction } from 'i18next';
import * as WidgetConfig from 'evolution-common/lib/services/questionnaire/types';
import * as odSurveyHelpers from 'evolution-common/lib/services/odSurvey/helpers';
import { singleJourneyModesGroupWidgetsNames, journeyModesWidgetsNames } from './widgetsNames';
import { getResponse } from 'evolution-common/lib/utils/helpers';

/**
 * Group for a single journey, so that paths of widgets can be relative to the
 * current journey instead of the whole active journey.
 */
export const singleJourneyModesGroup: WidgetConfig.GroupConfig = {
    type: 'group',
    path: 'household.persons.{_activePersonId}.journeys',
    title: (t: TFunction) => t('journeyModes:singleJourneyModesGroup'),
    showTitle: false,
    showGroupedObjectDeleteButton: false, // these buttons are added inside the group object as separate buttons
    showGroupedObjectAddButton: false, // these buttons are added as standalone buttons
    widgets: singleJourneyModesGroupWidgetsNames,
    filter: (interview, objects) => {
        const activePerson = odSurveyHelpers.getActivePerson({ interview });
        const activeJourney = odSurveyHelpers.getActiveJourney({ interview, person: activePerson });
        if (activeJourney === null) {
            throw new Error('journeyModes single journey group: Cannot find active journey');
        }
        if (objects[activeJourney._uuid] !== undefined) {
            return { [activeJourney._uuid]: objects[activeJourney._uuid] };
        }
        throw new Error('journeyModes single journey group: active journey is not part of the object array');
    }
};

export const journeyModes: WidgetConfig.GroupConfig = {
    type: 'group',
    path: 'modes',
    title: (t: TFunction) => t('journeyModes:journeyModes'),
    showTitle: false,
    showGroupedObjectDeleteButton: function (interview, path) {
        const currentMode = getResponse(
            interview,
            path,
            null
        ) as WidgetConfig.QuestionnaireObjectWithUuidAndSequence | null;
        return currentMode !== null && currentMode['_sequence'] > 1;
    },
    showGroupedObjectAddButton: function (interview, path) {
        const modes = getResponse(interview, path, {}) as {
            [segmentId: string]: WidgetConfig.QuestionnaireObjectWithUuidAndSequence;
        };
        const modesArray = Object.values(modes).sort((segmentA, segmentB) => {
            return segmentA['_sequence'] - segmentB['_sequence'];
        });
        const lastObject = modesArray[modesArray.length - 1];
        // First mode is created on section entry; the button is only
        // for an additional mode after the respondent said there is one.
        return lastObject !== undefined && (lastObject as any).otherModeUsed === 'yes';
    },
    groupedObjectAddButtonLabel: (t: TFunction) => t('journeyModes:AddComplementaryMode'),
    addButtonLocation: 'bottom' as const,
    widgets: journeyModesWidgetsNames
};
