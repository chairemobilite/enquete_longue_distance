import { TFunction } from 'i18next';

import { getPersonIdentificationString } from 'evolution-common/lib/services/odSurvey/helpers';
import { InputCheckboxType } from 'evolution-common/lib/services/questionnaire/types';
import { getInterviewableLongDistancePersons } from '../../common/commonHelpers';

export const hhMembers16PlusOrNoneCustomChoices: InputCheckboxType['choices'] = (interview) => {
    const choices = getInterviewableLongDistancePersons(interview).map((person) => ({
        value: person._uuid,
        label: (t) => getPersonIdentificationString({ person, t })
    }));
    choices.push({
        value: 'none',
        label: (t: TFunction) => t('travelerIdentification:hhMembers16Plus.none')
    });
    return choices;
};
