import config from 'evolution-common/lib/config/project.config';
import {
    InterviewAttributes,
    Journey,
    Person,
    QuestionnaireObjectWithUuidAndSequence,
    UserInterviewAttributes
} from 'evolution-common/lib/services/questionnaire/types';
import { getResponse } from 'evolution-common/lib/utils/helpers';
import * as odSurveyHelper from 'evolution-common/lib/services/odSurvey/helpers';
import { Activity } from 'evolution-common/lib/services/odSurvey/types';

// This file contains functions that can be used by frontend or backend, so it
// should not depend on anything other than common functions.

export type LongDistanceJourney = Journey & {
    modes: {
        [modeUuid: string]: QuestionnaireObjectWithUuidAndSequence & {
            mode: string;
            otherModeUsed: 'yes' | 'no';
        };
    };
    departureDate?: string;
    departurePeriod?: string;
    structure?: 'singleDay' | 'multiDaySamePlace' | 'multiDaySplit';
    overnightCount?: number;
    activity?: Activity;
};

export const getInterviewableLongDistancePersons = (interview: UserInterviewAttributes) =>
    odSurveyHelper.getPersonsArray({ interview }).filter((person) => person.age >= config.ages.householdMinimumAge);

/**
 * Get the household members who did long distance trips in the period.
 * Undefined if the questions are not answered or the answers are out of date
 *
 * @param interview The interview
 * @returns The household members with long distance trips in period,
 * can be empty. Undefined if the questions are unanswered
 */
export const getPersonsWithLongDistanceTrips = (interview: UserInterviewAttributes): Person[] | undefined => {
    const candidates = getInterviewableLongDistancePersons(interview);
    if (candidates.length === 1) {
        const personDidLongDistanceTrip = getResponse(
            interview,
            'household.personDidLongDistanceTripsInDateRangeSizeOne'
        );
        return personDidLongDistanceTrip === 'yes' ? candidates : personDidLongDistanceTrip === 'no' ? [] : undefined;
    }

    // Return the persons who did long distance trips
    const personUuidsWithLongDistanceTrips = getResponse(
        interview,
        'household.personsWithLongDistanceTripsInDateRange',
        null
    );
    if (!Array.isArray(personUuidsWithLongDistanceTrips)) {
        // Question is unanswered or badly answered
        return undefined;
    }

    // Return empty array no one did trips
    if (personUuidsWithLongDistanceTrips.length === 1 && personUuidsWithLongDistanceTrips[0] === 'none') {
        return [];
    }

    // Make sure the answered persons are among the candidates. If the count
    // does not match, the answer may be outdated, return undefined to make sure
    // it is asked again.
    const personsWithLongDistanceTrips = candidates.filter((person) =>
        personUuidsWithLongDistanceTrips.includes(person._uuid)
    );
    return personsWithLongDistanceTrips.length === personUuidsWithLongDistanceTrips.length
        ? personsWithLongDistanceTrips
        : undefined;
};

export const isJourneyValid = (journey: Journey) => {
    // FIXME Implement the rules for a valid journey
    return true;
};

export const hasAllValidJourneys = (interview: InterviewAttributes) => {
    const activePerson = odSurveyHelper.getActivePerson({ interview });
    const journeys = odSurveyHelper.getJourneysArray({ person: activePerson });
    return journeys.length > 0 && journeys.every(isJourneyValid);
};

/**
 * Get the interview date range this interview is for
 *
 * @param interview The interview
 * @return a 2 elements array of formatted date string
 */
export const getInterviewDateRange = (interview: InterviewAttributes): [string, string] => {
    const dateRange = getResponse(interview, '_longDistanceTripsDateRange');
    if (
        !Array.isArray(dateRange) ||
        dateRange.length !== 2 ||
        typeof dateRange[0] !== 'string' ||
        typeof dateRange[1] !== 'string'
    ) {
        throw new Error(`Invalid date range for interview: ${JSON.stringify(dateRange)}`);
    }
    return dateRange as [string, string];
};
