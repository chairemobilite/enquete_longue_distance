import { TFunction } from 'i18next';
import _escape from 'lodash/escape';
import { faPlusCircle, faDeleteLeft, faEdit } from '@fortawesome/free-solid-svg-icons';
import * as defaultInputBase from 'evolution-frontend/lib/components/inputs/defaultInputBase';
import { defaultConditional } from 'evolution-common/lib/services/widgets/conditionals/defaultConditional';
import * as WidgetConfig from 'evolution-common/lib/services/questionnaire/types';
import * as validations from 'evolution-common/lib/services/widgets/validations/validations';
import * as odSurveyHelpers from 'evolution-common/lib/services/odSurvey/helpers';
import * as customLabels from '../../common/customLabels';
import { addGroupedObjects } from 'evolution-common/lib/utils/helpers';
import { journeysGroupWidgetsNames } from './widgetsNames';

export const journeysGroup: WidgetConfig.GroupConfig = {
    type: 'group',
    path: 'household.persons.{_activePersonId}.journeys',
    title: (t: TFunction) => t('journeys:journeyGroupTitle'),
    showTitle: false,
    showGroupedObjectDeleteButton: false, // these buttons are added inside the group object as separate buttons
    showGroupedObjectAddButton: false, // these buttons are added as standalone buttons
    widgets: journeysGroupWidgetsNames
};

export const journeyEdit: WidgetConfig.ButtonWidgetConfig = {
    ...defaultInputBase.buttonNextBase,
    path: 'journeyEdit',
    color: 'blue',
    icon: faEdit,
    action: (callbacks, interview, path) => {
        const journeyContext = odSurveyHelpers.getJourneyContextFromPath({ interview, path });
        if (journeyContext === null) {
            throw new Error('Editing long distance journey: no journey context found');
        }
        callbacks.startUpdateInterview(
            {
                valuesByPath: {
                    ['response._activeJourneyId']: journeyContext.journey._uuid
                },
                userAction: {
                    type: 'buttonClick',
                    buttonId: path
                }
            },
            () => {
                callbacks.startNavigate();
            }
        );
    },
    label: (t: TFunction) => t('journeys:journeyEdit'),
    conditional: defaultConditional
};

export const journeyDelete: WidgetConfig.ButtonWidgetConfig = {
    ...defaultInputBase.buttonNextBase,
    path: 'journeyDelete',
    color: 'red',
    icon: faDeleteLeft,
    confirmPopup: {
        content: customLabels.journeyDeleteConfirm
    },
    label: (t: TFunction) => t('journeys:journeyDelete'),
    action: (callbacks, interview, path) => {
        const journeyContext = odSurveyHelpers.getJourneyContextFromPath({ interview, path });
        if (journeyContext === null) {
            throw new Error('Deleting long distance journey: no journey context found');
        }
        callbacks.startRemoveGroupedObjects(path.replace('.journeyDelete', ''));
    },
    conditional: defaultConditional
};

export const journeyAdd: WidgetConfig.ButtonWidgetConfig = {
    ...defaultInputBase.buttonNextBase,
    path: 'journeyAdd',
    color: 'blue',
    action: (callbacks, interview, path) => {
        const activePersonId = odSurveyHelpers.getCurrentPersonId({ interview });
        if (activePersonId === null) {
            throw new Error('Adding long distance journey: no active person set');
        }
        const journeyPath = `household.persons.${activePersonId}.journeys`;
        const newJourneyData = addGroupedObjects(interview, 1, undefined, journeyPath, []);
        const newJourney = newJourneyData.newObjects[0];
        if (newJourney === undefined) {
            throw new Error('Could not create new journey');
        }
        callbacks.startUpdateInterview(
            {
                valuesByPath: {
                    [`response.${journeyPath}.${newJourney._uuid}`]: newJourney,
                    ['response._activeJourneyId']: newJourney._uuid,
                    ...newJourneyData.valuesByPath
                },
                userAction: {
                    type: 'buttonClick',
                    buttonId: 'journeyAdd'
                }
            },
            (interview) => {
                callbacks.startNavigate();
            }
        );
    },
    icon: faPlusCircle,
    label: (t: TFunction) => t('journeys:journeyAdd'),
    conditional: defaultConditional
};
