import { TFunction } from 'i18next';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import { widgetsNames } from './widgetsNames';
import { getPersonsWithLongDistanceTrips } from '../../common/commonHelpers';
import { getResponse } from 'evolution-common/lib/utils/helpers';

export const currentSectionName: string = 'journeyStructure';
const previousSectionName: SectionConfig['previousSection'] = 'journeys';
const nextSectionName: SectionConfig['nextSection'] = 'journeyPlaces';

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:journeyStructure.title'),
    navMenu: {
        type: 'hidden',
        parentSection: 'journeys'
    },
    widgets: widgetsNames,
    // Do some actions before the section is loaded
    // Allow to click on the section menu
    enableConditional: function (interview) {
        // Enabled if the question about travelers is answered
        const personsWithLdTrips = getPersonsWithLongDistanceTrips(interview);
        return personsWithLdTrips !== undefined;
    },
    // Determine if the current section is completed
    completionConditional: function (interview) {
        // Complete when the current journey is valid
        // FIXME Implement
        return true;
    },
    isSectionVisible: (interview) => {
        const activeJourneyId = getResponse(interview, '_activeJourneyId', null);
        return activeJourneyId !== null;
    }
};

export default sectionConfig;
