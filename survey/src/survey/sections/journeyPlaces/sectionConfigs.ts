import { TFunction } from 'i18next';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import { widgetsNames } from './widgetsNames';
import { getPersonsWithLongDistanceTrips, LongDistanceJourney } from '../../common/commonHelpers';
import { addGroupedObjects, getResponse } from 'evolution-common/lib/utils/helpers';
import { getActiveJourney, getActivePerson } from 'evolution-common/lib/services/odSurvey/helpers';

export const currentSectionName: string = 'journeyPlaces';
const previousSectionName: SectionConfig['previousSection'] = 'journeyStructure';
const nextSectionName: SectionConfig['nextSection'] = 'journeyModes';

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:journeyPlaces.title'),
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
    },
    onSectionEntry: (interview, iterationContext) => {
        const person = getActivePerson({ interview });
        if (person === null) {
            // Log error, that is unexpected
            console.error(
                `journeyPlaces section.onSectionEntry: No person found for iteration context: ${JSON.stringify(iterationContext)}`
            );
            return undefined;
        }
        const currentJourney = getActiveJourney({ interview, person }) as LongDistanceJourney;
        if (currentJourney === null) {
            // The section is not visible without an active journey, so this is unexpected
            throw new Error(`journeyPlaces section.onSectionEntry: No active journey for person ${person._uuid}`);
        }

        // Initialize the first visited place if not set
        const existingPlaces = currentJourney.visitedPlaces;
        if (existingPlaces === undefined) {
            const { valuesByPath } = addGroupedObjects(
                interview,
                1,
                undefined,
                `household.persons.${person._uuid}.journeys.${currentJourney._uuid}.visitedPlaces`
            );
            return valuesByPath;
        }
        // FIXME Remove additional locations if the type of journey has changed
        return {};
    }
};

export default sectionConfig;
