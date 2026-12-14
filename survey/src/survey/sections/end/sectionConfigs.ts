import { TFunction } from 'i18next';
import { isSectionCompleted } from 'evolution-common/lib/services/questionnaire/sections/navigationHelpers';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import { widgetsNames } from './widgetsNames';
import { updateHouseholdSizeFromPersonCount } from '../../common/customHelpers';
import { getPersonsWithLongDistanceTrips, hasAllValidJourneys } from '../../common/commonHelpers';

export const currentSectionName: string = 'end';
const previousSectionName: SectionConfig['previousSection'] = 'journeys';
const nextSectionName: SectionConfig['nextSection'] = 'completed';

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:end.title'),
    navMenu: {
        type: 'inNav',
        menuName: (t: TFunction) => t('sectionConfigs:end.title')
    },
    widgets: widgetsNames,
    // Allow to click on the section menu
    enableConditional: function (interview) {
        // Enabled if there are no hh members with long distance trips, or if all journeys are valid
        const hhMembersWithLdTrips = getPersonsWithLongDistanceTrips(interview);
        if (hhMembersWithLdTrips === undefined) {
            return false;
        }
        if (hhMembersWithLdTrips.length === 0) {
            return true;
        }
        return hasAllValidJourneys(interview);
    },
    // Determine if the current section is completed
    completionConditional: function (interview) {
        return isSectionCompleted({ interview, sectionName: currentSectionName });
    },
    onSectionEntry: updateHouseholdSizeFromPersonCount
};

export default sectionConfig;
