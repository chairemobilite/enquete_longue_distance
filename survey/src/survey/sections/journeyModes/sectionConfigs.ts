import { TFunction } from 'i18next';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import { widgetsNames } from './widgetsNames';
import { getPersonsWithLongDistanceTrips, LongDistanceJourney } from '../../common/commonHelpers';
import { addGroupedObjects, getResponse } from 'evolution-common/lib/utils/helpers';
import { getActivePerson, getActiveJourney } from 'evolution-common/lib/services/odSurvey/helpers';

export const currentSectionName: string = 'journeyModes';
const previousSectionName: SectionConfig['previousSection'] = 'journeyPlaces';
const nextSectionName: SectionConfig['nextSection'] = 'journeys';

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:journeyModes.title'),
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
                `journeyModes section.onSectionEntry: No person found for iteration context: ${JSON.stringify(iterationContext)}`
            );
            return undefined;
        }
        const currentJourney = getActiveJourney({ interview, person }) as LongDistanceJourney;
        if (currentJourney === null) {
            // The section is not visible without an active journey, so this is unexpected
            throw new Error(`journeyModes section.onSectionEntry: No active journey for person ${person._uuid}`);
        }

        // Initialize the first mode if not set
        const existingModes = currentJourney.modes;
        if (existingModes === undefined) {
            const { valuesByPath } = addGroupedObjects(
                interview,
                1,
                undefined,
                `household.persons.${person._uuid}.journeys.${currentJourney._uuid}.modes`
            );
            return valuesByPath;
        }
        return {};
    }
};

export default sectionConfig;
