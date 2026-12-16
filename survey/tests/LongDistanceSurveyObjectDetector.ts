import { SurveyObjectDetector } from 'evolution-frontend/tests/ui-testing/SurveyObjectDetectors';

/*
 * Survey object detector with support for the objects inside the long distance
 * journeys, that the evolution detector does not detect: the visited places
 * (the evolution detector has them, but only through trip diaries, which are
 * not used here) and the modes of transport.
 *
 * Adds the following placeholders, for the objects of the active journey:
 * - ${activeJourneyVisitedPlaceId[n]}: the n-th visited place
 * - ${activeJourneyModeId[n]}: the n-th mode of transport
 *
 * TODO Move the detection of visited places and modes of the active journey to
 * the evolution `SurveyObjectDetector` and remove this class
 */

type JourneyObjectType = 'visitedPlaces' | 'modes';

// Matches a visited place or mode object, for example `response.household.persons.{personId}.journeys.{journeyId}.modes.{modeId}`
const journeyObjectKeyRegex =
    /^response\.household\.persons\.[0-9a-f-]{36}\.journeys\.([0-9a-f-]{36})\.(visitedPlaces|modes)\.([0-9a-f-]{36})$/;
const activeJourneyKeyRegex = /^response\._activeJourneyId$/;

const placeholderRegexes: { [objectType in JourneyObjectType]: RegExp } = {
    visitedPlaces: /\$\{activeJourneyVisitedPlaceId\[(\d+)\]\}/g,
    modes: /\$\{activeJourneyModeId\[(\d+)\]\}/g
};

export class LongDistanceSurveyObjectDetector extends SurveyObjectDetector {
    private activeJourneyId: string | undefined = undefined;
    // Object ids with their sequence, by object type and journey id
    private journeyObjects: {
        [objectType in JourneyObjectType]: { [journeyId: string]: { [objectId: string]: number } };
    } = { visitedPlaces: {}, modes: {} };

    public detectSurveyObjects(data: any) {
        super.detectSurveyObjects(data);
        Object.keys(data).forEach((key) => {
            if (activeJourneyKeyRegex.test(key)) {
                this.activeJourneyId = data[key];
                return;
            }
            const match = key.match(journeyObjectKeyRegex);
            if (match === null || data[key] === null || data[key] === undefined) {
                return;
            }
            const [, journeyId, objectType, objectId] = match;
            const objectsForJourney = (this.journeyObjects[objectType as JourneyObjectType][journeyId] ??= {});
            objectsForJourney[objectId] = data[key]['_sequence'];
        });
    }

    // Get the ids of the objects of the active journey, sorted by sequence
    private getActiveJourneyObjectIds(objectType: JourneyObjectType): string[] {
        if (this.activeJourneyId === undefined) {
            return [];
        }
        const objectsForJourney = this.journeyObjects[objectType][this.activeJourneyId] ?? {};
        return Object.keys(objectsForJourney).sort(
            (objectIdA, objectIdB) => objectsForJourney[objectIdA] - objectsForJourney[objectIdB]
        );
    }

    public replaceWithIds(str: string): string {
        let newString = str;
        (Object.keys(placeholderRegexes) as JourneyObjectType[]).forEach((objectType) => {
            const objectIds = this.getActiveJourneyObjectIds(objectType);
            newString = newString.replace(
                placeholderRegexes[objectType],
                (match, index) => objectIds[Number(index)] ?? match
            );
        });
        return super.replaceWithIds(newString);
    }
}
