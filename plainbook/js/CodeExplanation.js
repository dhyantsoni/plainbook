import { ref, computed, watch } from './vue.esm-browser.js';
import { createMarkdown } from './markdown.js';
import { EXPLANATION_AUDIENCES, EXPLANATION_LEVELS, audienceLabel, levelLabel,
         DEFAULT_EXPLANATION_AUDIENCE, DEFAULT_EXPLANATION_LEVEL } from './explanationOptions.js';

// The AI explanation of a cell's code (cell.metadata.ai_code_explanation), with
// controls to redo it for another audience or length. Settings holds only the
// defaults. The explanation is produced and invalidated on the backend.
const md = createMarkdown({ html: true });

export default {
    // audience / level: what `text` was written for (absent on older explanations).
    props: ['text', 'audience', 'level', 'defaultAudience', 'defaultLevel',
            'explaining', 'disabled'],
    emits: ['explain', 'interrupt'],
    setup(props, { emit }) {
        const rendered = computed(() => md.render(props.text || ''));

        const initialAudience = () => props.audience || props.defaultAudience || DEFAULT_EXPLANATION_AUDIENCE;
        const initialLevel = () => Number(props.level || props.defaultLevel || DEFAULT_EXPLANATION_LEVEL);
        const selAudience = ref(initialAudience());
        const selLevel = ref(initialLevel());
        watch(() => [props.text, props.audience, props.level], () => {
            selAudience.value = initialAudience();
            selLevel.value = initialLevel();
        });

        const writtenFor = computed(() => {
            if (!props.text || !props.audience) return null;
            return [audienceLabel(props.audience), levelLabel(props.level)].filter(Boolean).join(' · ');
        });
        // Highlights Re-explain once the choice differs from what is shown.
        const changed = computed(() => !props.text
            || selAudience.value !== (props.audience || null)
            || selLevel.value !== Number(props.level || 0));
        const selectedHint = computed(() =>
            (EXPLANATION_AUDIENCES.find(a => a.value === selAudience.value) || {}).hint || '');

        const explain = () => {
            if (props.disabled) return;
            emit('explain', { audience: selAudience.value, level: selLevel.value });
        };

        return { rendered, selAudience, selLevel, writtenFor, changed, selectedHint, explain,
                 audiences: EXPLANATION_AUDIENCES, levels: EXPLANATION_LEVELS, audienceLabel };
    },
    template: /* html */ `
        <div class="code-explanation bg-scheme-bis border-top">
            <div class="code-explanation-header px-4 pt-3 pb-2">
                <div class="code-explanation-title">
                    <span class="icon is-small"><i class="bx bx-message-bubble-detail"></i></span>
                    <span class="has-text-weight-semibold">Explanation</span>
                    <span v-if="writtenFor" class="has-text-grey">written for {{ writtenFor }}</span>
                </div>
                <div class="code-explanation-controls" @click.stop>
                    <span class="has-text-grey" aria-hidden="true">For</span>
                    <div class="select is-small">
                        <select v-model="selAudience" :title="selectedHint" aria-label="Explain for"
                                :disabled="explaining">
                            <option v-for="a in audiences" :key="a.value" :value="a.value">{{ a.label }}</option>
                        </select>
                    </div>
                    <div class="select is-small">
                        <select v-model.number="selLevel" aria-label="Length" :disabled="explaining">
                            <option v-for="l in levels" :key="l.value" :value="l.value">{{ l.label }}</option>
                        </select>
                    </div>
                    <button v-if="explaining" class="button is-small"
                            title="Stop explaining" @click.stop="$emit('interrupt')">
                        <span class="icon"><i class="bx bx-stop-circle"></i></span><span>Stop</span>
                    </button>
                    <button v-else class="button is-small" :class="{ 'is-info': changed }"
                            :disabled="disabled"
                            :title="text ? 'Write the explanation again, for the reader and length chosen' : 'Explain this cell'"
                            @click.stop="explain">
                        <span class="icon"><i class="bx" :class="text ? 'bx-refresh-cw' : 'bx-message-bubble-detail'"></i></span>
                        <span>{{ text ? 'Re-explain' : 'Explain' }}</span>
                    </button>
                </div>
            </div>
            <p v-if="explaining" class="code-explanation-status px-4 pb-2 has-text-grey">
                <span class="icon is-small"><i class="bx bx-loader-lines-alt bx-spin"></i></span>
                Writing an explanation for {{ audienceLabel(selAudience) }}…
            </p>
            <div v-if="text" class="explanation-body content px-4 pb-4"
                 :class="{ 'is-superseded': explaining }" v-html="rendered" v-mathjax></div>
            <p v-else-if="!explaining" class="code-explanation-status px-4 pb-4 has-text-grey">
                No explanation yet. Choose who it is for and how long, then click Explain.
            </p>
        </div>
    `
};
