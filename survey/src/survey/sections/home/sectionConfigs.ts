import { TFunction } from 'i18next';
import { isSectionCompleted } from 'evolution-common/lib/services/questionnaire/sections/navigationHelpers';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import { widgetsNames } from './widgetsNames';
import { customPreload } from './customPreload';

export const currentSectionName: string = 'home';
const previousSectionName: SectionConfig['previousSection'] = null;
const nextSectionName: SectionConfig['nextSection'] = 'household';

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:home.title'),
    navMenu: {
        type: 'inNav',
        menuName: (t: TFunction) => t('sectionConfigs:home.title')
    },
    widgets: widgetsNames,
    // Do some actions before the section is loaded
    preload: customPreload,
    // Allow to click on the section menu
    enableConditional: true,
    // Determine if the current section is completed
    completionConditional: function (interview) {
        return isSectionCompleted({ interview, sectionName: currentSectionName });
    }
};

export default sectionConfig;
