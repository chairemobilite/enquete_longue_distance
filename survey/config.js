const moment = require('moment');

const holidays = ['2026-09-07', '2026-10-12', '2026-12-25', '2027-01-01'];

moment.updateLocale('fr', {
    holidays,
    holidayFormat: 'YYYY-MM-DD',
    longDateFormat: {
        LL: 'dddd Do MMMM YYYY',
    }
});

moment.updateLocale('en', {
    holidays,
    holidayFormat: 'YYYY-MM-DD',
    longDateFormat: {
        LL: 'dddd, MMMM Do YYYY',
    }
});

module.exports = {
    projectShortname: `enquete_longue_distance`,
    projectDirectory: `${__dirname}/runtime`,
    logoPaths: {
        fr: '/dist/images/logo_enquete_longue_distance_fr.svg',
        en: '/dist/images/logo_enquete_longue_distance_en.svg'
    },
    countryCode: 'CA',
    hasAccessCode: true,
    forceRecalculateTransitTrips: false,
    updateTransitRoutingIfCalculatedBefore: moment('2024-03-07').unix(), // timestamp, will recalculate transit trips if calculated before this date
    startButtonColor: 'turquoise', // styles for turquoise buttons are in the project's styles.scss file
    ages: {
        interviewableMinimumAge: 5,
        selfResponseMinimumAge: 14,
        householdMinimumAge: 16
    },
    singlePersonInterview: false,
    allowChangeSectionWithoutValidation: true,
    introductionTwoParagraph: true,
    includePartTimeStudentOccupation: true,
    includeWorkerAndStudentOccupation: true,
    acceptUnknownDidTrips: false,
    logDatabaseUpdates: true,
    askForAccessCode: true,
    isPartTwo: false,
    primaryAuthMethod: 'byField',
    adminAuth: {
        localLogin: {
            allowRegistration: true,
            registerWithEmailOnly: true,
            confirmEmail: true,
            confirmEmailStrategy: 'confirmByAdmin',
            forgotPasswordPage: true
        }
    },
    auth: {
        passwordless: false,
        anonymous: false,
        google: false,
        facebook: false,
        byField: {
            postalCodeField: 'home_postalCode'
        }
    },
    postalCodeRegion: 'quebec',
    surveySupportForm: true,
    captchaComponentType: 'capjs',
    mapDefaultZoom: 10,
    mapDefaultCenter: {
        lat: 46.81289,
        lon: -71.21461
    },
    mapAerialTilesUrl: undefined, // aerial imagery usually requires permission to use. Feel free to add your own url to this file in your local environment.
    mapMaxGeocodingResultsBounds: [
        {
            lat: 47.033374,
            lng: -70.8030445
        },
        {
            lat: 46.518331,
            lng: -71.671425
        }],
    detectLanguage: false,
    detectLanguageFromUrl: true,
    languages: ['fr', 'en'],
    locales: {
        fr: 'fr-CA',
        en: 'en-CA'
    },
    languageNames: {
        fr: 'Français',
        en: 'English'
    },
    title: {
        fr: 'Enquête Nationale Longue Distance 2027',
        en: '2027 National Long Distance Survey'
    },
    defaultLocale: 'fr',
    timezone: 'America/Montreal',
    requiredFieldsBySurveyObject: {
        interview: [],
        household: [],
        home: [],
        organization: [],
        vehicle: [],
        person: [],
        journey: [],
        tripChain: [],
        visitedPlace: [],
        trip: [],
        segment: [],
        junction: [],
        workPlace: [],
        schoolPlace: []
    },
    auditChecksGroup: 'travelSurvey', // custom by default so older surveys work.
    reviewableSurveyObjects: ['interview', 'home', 'household', 'person', 'journey', 'trip'],
    surveyBase: 'householdBased'
};
