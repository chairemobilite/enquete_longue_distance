import _merge from 'lodash/merge';
import { TFunction } from 'i18next';
import { isSectionCompleted } from 'evolution-common/lib/services/questionnaire/sections/navigationHelpers';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import { widgetsNames } from './widgetsNames';
import { updateHouseholdSizeFromPersonCount } from '../../common/customHelpers';
import { getResponse } from 'evolution-common/lib/utils/helpers';

export const currentSectionName: string = 'completed';
const previousSectionName: SectionConfig['previousSection'] = 'end';
const nextSectionName: SectionConfig['nextSection'] = null;

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:completed.title'),
    navMenu: {
        type: 'hidden',
        parentSection: 'end'
    },
    widgets: widgetsNames,
    // Do some actions before the section is loaded
    // Allow to click on the section menu
    enableConditional: function (interview) {
        return isSectionCompleted({ interview, sectionName: previousSectionName });
    },
    // Determine if the current section is completed
    completionConditional: function (interview) {
        return isSectionCompleted({ interview, sectionName: currentSectionName });
    },
    onSectionEntry: function (interview) {
        const needUpdateHouseholdSize = updateHouseholdSizeFromPersonCount(interview);
        const isCompleted = getResponse(interview, '_isCompleted', false);
        if (!isCompleted) {
            // If the survey is not completed, we set the _interviewFinished response to true to tell the server to complete the survey
            // FIXME This is a temporary fix, to make sure the server completes the survey with server timestamp, until it is done automatically by evolution when https://github.com/chairemobilite/evolution/issues/1026 is fixed
            const updatedValues = { 'response._interviewFinished': true };
            return needUpdateHouseholdSize ? _merge(updatedValues, needUpdateHouseholdSize) : updatedValues;
        }
        return needUpdateHouseholdSize;
    }
};

export default sectionConfig;
