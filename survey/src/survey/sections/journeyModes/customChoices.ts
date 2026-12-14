import { longDistanceModeOfTransport } from '../../common/choices';
import { getModeIcon } from 'evolution-common/lib/services/questionnaire/sections/segments/modeIconMapping';
import { Mode } from 'evolution-common/lib/services/odSurvey/types';

// RideSharing and ferry are the only that does not have an equivalent icon, set to the taxi mode icon
const getIconForMode = (mode: string) => {
    switch (mode) {
    case 'rideSharing':
        return getModeIcon('taxi');
    case 'ferry':
        return getModeIcon('transitFerry');
    default:
        return getModeIcon(mode as Mode);
    }
};

export const longDistanceModeOfTransportCustomChoices = longDistanceModeOfTransport.map((mode) => ({
    ...mode,
    iconPath: getIconForMode(mode.value)
}));
