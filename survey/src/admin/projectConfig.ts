/*
 * Copyright 2025, Polytechnique Montreal and contributors
 *
 * This file is licensed under the MIT License.
 * License text available at https://opensource.org/licenses/MIT
 */
import { setProjectConfig } from 'evolution-backend/lib/config/projectConfig';
import serverUpdateCallbacks from '../survey/server/serverFieldUpdate';
import serverValidations from '../survey/server/serverValidations';
import roleDefinitions from './server/roleDefinitions';
import { surveyObjectParsers } from './parsers';

export const configureProject = () => {
    setProjectConfig({
        serverUpdateCallbacks,
        serverValidations,
        roleDefinitions,
        surveyObjectParsers
    });
};
