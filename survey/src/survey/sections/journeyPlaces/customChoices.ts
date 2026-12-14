import { ChoiceType } from 'evolution-common/lib/services/questionnaire/types';
import { longDistanceActivity } from '../../common/choices';
import { getActivityIcon } from 'evolution-common/lib/services/questionnaire/sections/visitedPlaces/activityIconMapping';
import { Activity } from 'evolution-common/lib/services/odSurvey/types';

export const longDistanceActivityCustomChoices: ChoiceType[] = longDistanceActivity.map((activity) => ({
    ...activity,
    iconPath: getActivityIcon(activity.value as Activity)
}));
