/*
 * Copyright 2024, Polytechnique Montreal and contributors
 *
 * This file is licensed under the MIT License.
 * License text available at https://opensource.org/licenses/MIT
 */
// This is a skeleton template for a questionnaire section template. It is used
// to generate the code for a new section. It can be updated as desired.
import React from 'react';

import LoadingPage from 'chaire-lib-frontend/lib/components/pages/LoadingPage';
import { SectionProps, useSectionTemplate } from 'evolution-frontend/lib/components/hooks/useSectionTemplate';
import { Widget } from 'evolution-frontend/lib/components/survey/Widget';

export const SegmentsSection: React.FC<SectionProps> = (props: SectionProps) => {
    const { preloaded } = useSectionTemplate(props);

    // Scroll to top when the section is rendered
    React.useEffect(() => {
        window.scrollTo(0, 0);
    }, [props.shortname]);

    if (!preloaded) {
        return <LoadingPage />;
    }

    const widgetComponents: React.ReactNode[] = [];

    for (let i = 0, count = props.sectionConfig.widgets.length; i < count; i++) {
        const widgetShortname = props.sectionConfig.widgets[i];
        widgetComponents.push(
            <Widget
                key={widgetShortname}
                currentWidgetShortname={widgetShortname}
                nextWidgetShortname={props.sectionConfig.widgets[i + 1]}
                sectionName={props.shortname}
                interview={props.interview}
                errors={props.errors}
                user={props.user}
                loadingState={props.loadingState}
                startUpdateInterview={props.startUpdateInterview}
                startAddGroupedObjects={props.startAddGroupedObjects}
                startRemoveGroupedObjects={props.startRemoveGroupedObjects}
                startNavigate={props.startNavigate}
            />
        );
    }

    // FIXME Handle journey display and selection/go to next section

    return (
        <section className={`survey-section survey-section-shortname-${props.shortname}`}>
            <div className="survey-section__content">
                <div>{widgetComponents}</div>
            </div>
        </section>
    );
};

export default SegmentsSection;
