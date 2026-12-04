
import config from 'chaire-lib-common/lib/config/shared/project.config';
import updateCallbacks from '../serverFieldUpdate';
import _cloneDeep from 'lodash/cloneDeep';
import each from 'jest-each';
import { getPreFilledResponseByPath } from 'evolution-backend/lib/services/interviews/serverFieldUpdate';
import { InterviewAttributes } from 'evolution-common/lib/services/questionnaire/types';
import participantsDbQueries from 'evolution-backend/lib/models/participants.db.queries';
import '../serverValidations'; // Make sure access code format validation is registered

jest.useFakeTimers();

jest.mock('evolution-backend/lib/models/participants.db.queries', () => ({
    getById: jest.fn().mockResolvedValue({ username: '1111-1111-H1A 1A1' })
}));
const getParticipantByIdMock = participantsDbQueries.getById as jest.MockedFunction<typeof participantsDbQueries.getById>;

jest.mock('evolution-backend/lib/services/interviews/serverFieldUpdate', () => ({
    getPreFilledResponseByPath: jest.fn().mockResolvedValue({})
}));
const preFilledMock = getPreFilledResponseByPath as jest.MockedFunction<typeof getPreFilledResponseByPath>;

const baseInterview: InterviewAttributes = {
    response: {
        household: {
            size: 1,
            tripsDate: '2022-09-26',
            persons: {
                a12345: {
                    age: 56,
                    gender: 'female',
                    occupation: 'fullTimeStudent',
                    journeys: {
                        j1: {
                            _sequence: 1,
                            _uuid: 'j1',
                            personDidTrips: 'yes',
                            visitedPlaces: {
                                p1: {
                                    geography: { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.1, 45.1] }, properties: { lastAction: 'shortcut' }},
                                    activity: 'service',
                                    arrivalTime: 42900,
                                    departureTime: 45000,
                                    nextPlaceCategory: 'visitedAnotherPlace'
                                } as any,
                                p2: {
                                    geography: { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.3, 45.0] }, properties: { lastAction: 'shortcut' }},
                                    activity: 'service',
                                    arrivalTime: 46800,
                                    departureTime: 54000,
                                    nextPlaceCategory: 'visitedAnotherPlace'
                                } as any
                            },
                            trips: {
                                t1: {
                                    _originVisitedPlaceUuid: 'p1',
                                    _destinationVisitedPlaceUuid: 'p2',
                                    segments: {
                                        s1: {
                                            _sequence: 1,
                                            mode: 'transitBus'
                                        }
                                    }
                                }
                            }
                        }
                    }
                } as any
            }
        } as any,
        _previousDay: '2022-09-12',
        _activePersonId: 'a12345'
    },
    id: 1,
    uuid: 'arbitrary',
    participant_id: 1,
    is_completed: false,
    validations: {},
    is_valid: true
};

beforeEach(() => {
    jest.clearAllMocks();
});

describe('access code update', () => {

    beforeEach(() => {
        jest.clearAllMocks();
        config.postalCodeRegion = 'quebec';
    });

    const updateCallback = (updateCallbacks.find((callback) => callback.field === 'accessCode') as any).callback;

    test('properly formatted access code, with data, postal code match', async () => {
        const interview = _cloneDeep(baseInterview);

        // Prepare data to return
        const prefillData = {
            'home.address': '123 Main St',
            'home.city': 'Montreal',
            'home.postalCode': 'H1A 1A1',
            'home._addressIsPrefilled': true
        }
        preFilledMock.mockResolvedValueOnce(prefillData);
        const updateResult = await updateCallback(interview, '1111-1111');

        expect(preFilledMock).toHaveBeenCalledWith('1111-1111', interview);
        expect(updateResult).toEqual({ ...prefillData, _accessCodeConfirmed: true });
        expect(getParticipantByIdMock).toHaveBeenCalledWith(baseInterview.participant_id);
    });

    test('properly formatted access code, with data, but postal code mismatch', async () => {
        const interview = _cloneDeep(baseInterview);

        // Prepare data to return
        const prefillData = {
            'home.address': '123 Main St',
            'home.city': 'Montreal',
            'home.postalCode': 'H0H 0H0',
            'home._addressIsPrefilled': true
        }
        preFilledMock.mockResolvedValueOnce(prefillData);
        const updateResult = await updateCallback(interview, '1111-1111');

        expect(preFilledMock).toHaveBeenCalledWith('1111-1111', interview);
        expect(updateResult).toEqual({
            _accessCodeConfirmed: true,
            _postalCodeMismatch: true,
            _userPostalCode: 'H1A 1A1'
        });
        expect(getParticipantByIdMock).toHaveBeenCalledWith(baseInterview.participant_id);
    });

    test('properly formatted access code, with data, but with a participant without postal code', async () => {
        const interview = _cloneDeep(baseInterview);

        // Prepare data to return
        const prefillData = {
            'home.address': '123 Main St',
            'home.city': 'Montreal',
            'home.postalCode': 'H0H 0H0',
            'home._addressIsPrefilled': true
        }
        preFilledMock.mockResolvedValueOnce(prefillData);
        getParticipantByIdMock.mockResolvedValueOnce({ username: 'phoneInterview1234314231', id: 1 });
        const updateResult = await updateCallback(interview, '1111-1111');

        expect(preFilledMock).toHaveBeenCalledWith('1111-1111', interview);
        expect(updateResult).toEqual({ ...prefillData, _accessCodeConfirmed: true });
        expect(getParticipantByIdMock).toHaveBeenCalledWith(baseInterview.participant_id);
    });

    test('properly formatted access code, with data, but with a participant with username with same pattern', async () => {
        const interview = _cloneDeep(baseInterview);

        // Prepare data to return
        const prefillData = {
            'home.address': '123 Main St',
            'home.city': 'Montreal',
            'home.postalCode': 'H0H 0H0',
            'home._addressIsPrefilled': true
        }
        preFilledMock.mockResolvedValueOnce(prefillData);
        getParticipantByIdMock.mockResolvedValueOnce({ username: '1111-1111-nota  postal code', id: 1 });
        const updateResult = await updateCallback(interview, '1111-1111');

        expect(preFilledMock).toHaveBeenCalledWith('1111-1111', interview);
        expect(updateResult).toEqual({ ...prefillData, _accessCodeConfirmed: true });
        expect(getParticipantByIdMock).toHaveBeenCalledWith(baseInterview.participant_id);
    });

    each([
        ['11111111', '1111-1111'],
        ['1111 1111', '1111-1111'],
        ['1111  1111', '1111-1111'],
    ]).test('access code to reformat, without data %s', async (accessCode, expected) => {
        const interview = _cloneDeep(baseInterview);

        const updateResult = await updateCallback(interview, accessCode);
        expect(preFilledMock).toHaveBeenCalledWith(expected, interview);
        expect(updateResult).toEqual({ accessCode: expected, _accessCodeConfirmed: true });
    });

    test('undefined access code', async() => {
        const interview = _cloneDeep(baseInterview);

        expect(await updateCallback(interview, undefined)).toEqual({ });
        expect(preFilledMock).not.toHaveBeenCalled();
    });

    test('invalid access code', async() => {
        const interview = _cloneDeep(baseInterview);

        expect(await updateCallback(interview, 'invalid')).toEqual({ });
        expect(preFilledMock).not.toHaveBeenCalled();
    });

    test('already confirmed access code', async() => {
        const interview = _cloneDeep(baseInterview);
        interview.response._accessCodeConfirmed = true;

        expect(await updateCallback(interview, '1111-1111')).toEqual({ });
        expect(preFilledMock).not.toHaveBeenCalled();
    });

    test('error in get prefilled', async () => {
        const interview = _cloneDeep(baseInterview);

        preFilledMock.mockRejectedValueOnce(new Error('Error getting prefilled data'));
        const updateResult = await updateCallback(interview, '11111111');
        expect(preFilledMock).toHaveBeenCalledWith('1111-1111', interview);
        expect(updateResult).toEqual({ });
    });

});

describe('test complete survey', function () {

    beforeEach(() => {
        jest.clearAllMocks();
    })
    const updateCallback = (updateCallbacks.find((callback) => callback.field === '_interviewFinished') as any).callback;

    test('_interviewFinished is not `true`', async () => {
        const interview = _cloneDeep(baseInterview);
        expect(await updateCallback(interview, 'somestring')).toEqual({});
    });

    test('Interview not set as completed', async () => {
        const interview = _cloneDeep(baseInterview);
        expect(await updateCallback(interview, true)).toEqual({ '_isCompleted': true, '_completedAt': expect.any(Number) });
    });

    test('Interview already set as completed', async () => {
        const interview = _cloneDeep(baseInterview);
        interview.response._isCompleted = true;
        interview.response._completedAt = 1234567890; // Arbitrary timestamp
        expect(await updateCallback(interview, true)).toEqual({});
    });

});
