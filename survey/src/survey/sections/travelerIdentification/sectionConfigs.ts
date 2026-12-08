import { TFunction } from 'i18next';
import { isSectionCompleted } from 'evolution-common/lib/services/questionnaire/sections/navigationHelpers';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import { widgetsNames } from './widgetsNames';
import { getInterviewableLongDistancePersons } from '../../common/commonHelpers';

export const currentSectionName: string = 'travelerIdentification';
const previousSectionName: SectionConfig['previousSection'] = 'longDistance';
const nextSectionName: SectionConfig['nextSection'] = 'journeys';

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:travelerIdentification.title'),
    navMenu: {
        type: 'hidden',
        parentSection: 'longDistance'
    },
    widgets: widgetsNames,
    // Do some actions before the section is loaded
    // Allow to click on the section menu
    enableConditional: function (interview) {
        return isSectionCompleted({ interview, sectionName: previousSectionName });
    },
    isSectionVisible: (interview) => {
        // Section is visible if there is at least one household member of interviewable age.
        return getInterviewableLongDistancePersons(interview).length > 0;
    },
    // Determine if the current section is completed
    completionConditional: function (interview) {
        return isSectionCompleted({ interview, sectionName: currentSectionName });
    }
};

export default sectionConfig;
