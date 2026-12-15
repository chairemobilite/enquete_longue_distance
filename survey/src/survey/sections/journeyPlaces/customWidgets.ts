import { TFunction } from 'i18next';
import * as WidgetConfig from 'evolution-common/lib/services/questionnaire/types';
import * as odSurveyHelpers from 'evolution-common/lib/services/odSurvey/helpers';
import * as conditionals from '../../common/conditionals';
import { getResponse } from 'evolution-common/lib/utils/helpers';
import * as validations from 'evolution-common/lib/services/widgets/validations/validations';
import { singleJourneyPlacesGroupWidgetsNames, visitedPlacesGroupWidgetsNames } from './widgetsNames';
import { LocationWithNameWidgetsFactory } from 'evolution-common/lib/services/questionnaire/sections/common/widgetsLocation';
import { getActivityMarkerIcon } from 'evolution-common/lib/services/questionnaire/sections/visitedPlaces/activityIconMapping';
import { Activity } from 'evolution-common/lib/services/odSurvey/types';
import { LongDistanceJourney } from '../../common/commonHelpers';

/**
 * Group for a single journey, so that paths of widgets can be relative to the
 * current journey instead of the whole active journey.
 */
export const singleJourneyPlacesGroup: WidgetConfig.GroupConfig = {
    type: 'group',
    path: 'household.persons.{_activePersonId}.journeys',
    title: (t: TFunction) => t('journeyPlaces:singleJourneyPlacesGroup'),
    showTitle: false,
    showGroupedObjectDeleteButton: false, // these buttons are added inside the group object as separate buttons
    showGroupedObjectAddButton: false, // these buttons are added as standalone buttons
    widgets: singleJourneyPlacesGroupWidgetsNames,
    filter: (interview, objects) => {
        const activePerson = odSurveyHelpers.getActivePerson({ interview });
        const activeJourney = odSurveyHelpers.getActiveJourney({ interview, person: activePerson });
        if (activeJourney === null) {
            throw new Error('journeyPlaces single journey group: Cannot find active journey');
        }
        if (objects[activeJourney._uuid] !== undefined) {
            return { [activeJourney._uuid]: objects[activeJourney._uuid] };
        }
        throw new Error('journeyPlaces single journey group: active journey is not part of the object array');
    }
};

export const visitedPlacesGroup: WidgetConfig.GroupConfig = {
    type: 'group',
    path: 'visitedPlaces',
    title: (t: TFunction) => t('journeyPlaces:visitedPlacesGroup'),
    showTitle: false,
    showGroupedObjectDeleteButton: function (interview, path) {
        const currentPlace = getResponse(
            interview,
            path,
            null
        ) as WidgetConfig.QuestionnaireObjectWithUuidAndSequence | null;
        return currentPlace !== null && currentPlace['_sequence'] > 1;
    },
    showGroupedObjectAddButton: function (interview, path) {
        const journeyContext = odSurveyHelpers.getJourneyContextFromPath({ interview, path });
        if (journeyContext === null) {
            throw new Error('showGroupedObjectAddButton: journey context not found');
        }
        const currentJourney = journeyContext.journey as LongDistanceJourney;
        const visitedPlaces = odSurveyHelpers.getVisitedPlacesArray({ journey: currentJourney });

        return (
            currentJourney.structure === 'multiDaySplit' &&
            typeof currentJourney.overnightCount === 'number' &&
            visitedPlaces.length < currentJourney.overnightCount
        );
    },
    groupedObjectAddButtonLabel: (t: TFunction) => t('journeyPlaces:addGroupedObject'),
    groupedObjectDeleteButtonLabel: (t: TFunction) => t('journeyPlaces:deleteThisGroupedObject'),
    widgets: visitedPlacesGroupWidgetsNames,
    conditional: conditionals.journeyActivityIsSet
};

// For long distance places, we do not require the same precision as for the
// home location, so we use a lower zoom value for this case
const minimalZoomForVisitedPlace = 13;
const visitedPlacesWidgets = new LocationWithNameWidgetsFactory({
    widgetNamePrefix: 'visitedPlace',
    nameWidget: {
        label: (t: TFunction, interview, path) => {
            const visitedPlaceContext = odSurveyHelpers.getVisitedPlaceContextFromPath({ interview, path });
            if (visitedPlaceContext === null) {
                throw new Error('visitedPlaceName label: visited place context not found');
            }

            return t('journeyPlaces:visitedPlaceName', {
                context: (visitedPlaceContext.journey as LongDistanceJourney).structure
            });
        },
        conditional: conditionals.journeyActivityIsSet,
        validations: validations.requiredValidation
    },
    geographyWidget: {
        label: (t: TFunction) => t('journeyPlaces:visitedPlaceGeography'),
        conditional: conditionals.journeyActivityIsSet,
        icon: {
            url: (interview, path) => {
                // Get the icons for the activity
                const activity = getResponse(interview, path, null, '../../activity') as Activity | null;
                return getActivityMarkerIcon(activity);
            },
            size: [70, 70]
        },
        showSearchPlaceButton: true,
        containsHtml: true,
        refreshGeocodingLabel: (t: TFunction) => t('journeys:refreshGeocodingLabel'),
        validations: (value, _customValue, interview, path) => {
            // It is long distance survey, a rough location is acceptable, so we
            // do not add the "geocoding is imprecise" validation from the OD
            // visited places
            const geography: any = getResponse(interview, path, null, '../geography');
            const geographyValidations: any[] = [
                ...validations.requiredValidation(value, _customValue, interview, path),
                {
                    validation:
                        geography &&
                        geography.properties.lastAction &&
                        (geography.properties.lastAction === 'mapClicked' ||
                            geography.properties.lastAction === 'markerDragged') &&
                        geography.properties.zoom < minimalZoomForVisitedPlace,
                    errorMessage: (t: TFunction) => t('visitedPlaces:locationIsNotPreciseError')
                }
            ];
            return geographyValidations;
        }
    }
}).getWidgetConfigs();

export const visitedPlaceName: WidgetConfig.QuestionWidgetConfig = visitedPlacesWidgets['visitedPlaceName'];

export const visitedPlaceGeography: WidgetConfig.QuestionWidgetConfig = visitedPlacesWidgets['visitedPlaceGeography'];
