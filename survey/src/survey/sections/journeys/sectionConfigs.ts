import { TFunction } from 'i18next';
import { SectionConfig } from 'evolution-common/lib/services/questionnaire/types';
import * as odSurveyHelper from 'evolution-common/lib/services/odSurvey/helpers';
import { widgetsNames } from './widgetsNames';
import SectionTemplate from './template';
import appConfig from 'evolution-frontend/lib/config/application.config';
import { randomInArray } from 'chaire-lib-common/lib/utils/RandomUtils';
import { getPersonsWithLongDistanceTrips, hasAllValidJourneys } from '../../common/commonHelpers';
import { getResponse } from 'evolution-common/lib/utils/helpers';

appConfig.templateMapping['journeysSection'] = SectionTemplate;

export const currentSectionName: string = 'journeys';
const previousSectionName: SectionConfig['previousSection'] = 'travelerIdentification';
const nextSectionName: SectionConfig['nextSection'] = 'end';

// Config for the section
export const sectionConfig: SectionConfig = {
    previousSection: previousSectionName,
    nextSection: nextSectionName,
    title: (t: TFunction) => t('sectionConfigs:journeys.title'),
    navMenu: {
        type: 'hidden',
        parentSection: 'longDistance'
    },
    // The template to fill is in the 'template.tsx' file of this section
    template: 'journeysSection',
    widgets: widgetsNames,
    // Do some actions before the section is loaded
    // Allow to click on the section menu
    enableConditional: function (interview) {
        // Enabled if the question about travelers is answered
        const personsWithLdTrips = getPersonsWithLongDistanceTrips(interview);
        return personsWithLdTrips !== undefined;
    },
    // Determine if the current section is completed
    isSectionCompleted: function (interview) {
        return hasAllValidJourneys(interview);
    },
    isSectionVisible: (interview) => {
        // Visible only if there are persons who did long distance travel
        const personsWithLdTrips = getPersonsWithLongDistanceTrips(interview);
        return Array.isArray(personsWithLdTrips) && personsWithLdTrips.length > 0;
    },
    repeatedBlock: {
        iterationRule: {
            type: 'surveyObjectPath',
            path: 'household.persons.{_activePersonId}.journeys'
        },
        skipSelectionInNaturalFlow: false,
        activeSurveyObjectPath: '_activeJourneyId',
        pathPrefix: 'journey',
        sections: ['journeyEdit'],
        isIterationValid: (interview, iterationContext) => {
            // FIXME Determine the rules for a valid long distance trip
            return true;
        }
    }
};

export default sectionConfig;
