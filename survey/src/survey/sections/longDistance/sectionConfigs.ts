import { TFunction } from 'i18next';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import { widgetsNames } from './widgetsNames';
import { householdMembersSectionComplete } from '../../common/helper';
import { getInterviewableLongDistancePersons } from '../../common/commonHelpers';
import { updateHouseholdSizeFromPersonCount } from '../../common/customHelpers';

export const currentSectionName: string = 'longDistance';
const previousSectionName: SectionConfig['previousSection'] = 'household';
const nextSectionName: SectionConfig['nextSection'] = 'travelerIdentification';

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:longDistance.title'),
    navMenu: {
        type: 'inNav',
        menuName: (t: TFunction) => t('sectionConfigs:longDistance.title')
    },
    widgets: widgetsNames,
    // Allow to click on the section menu
    enableConditional: function (interview) {
        return householdMembersSectionComplete(interview);
    },
    isSectionVisible: (interview) => {
        // Section is visible if there is at least one household member of interviewable age.
        return getInterviewableLongDistancePersons(interview).length > 0;
    },
    onSectionEntry: updateHouseholdSizeFromPersonCount
};

export default sectionConfig;
