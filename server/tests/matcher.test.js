// Run with:  npm test   (from the server folder)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import { findBestResponse, closestTopics } from '../services/chatMatcher.js';
import { PROMPT_POOL, TOPIC_LINKS, TOPIC_ERAS } from '../../client/src/constants/chatConfig.js';

const kb = JSON.parse(fs.readFileSync(new URL('../responses.json', import.meta.url), 'utf-8'));
const topicIds = new Set(kb.topics.map((t) => t.id));
const topicOf = (question) => findBestResponse(question, kb).matchedTopic;

test('responses.json topics have unique ids and at least one response', () => {
    assert.equal(topicIds.size, kb.topics.length, 'duplicate topic id');
    for (const topic of kb.topics) {
        assert.ok(topic.keywords?.length, `${topic.id} has no keywords`);
        assert.ok(topic.responses?.length, `${topic.id} has no responses`);
    }
});

test('every suggested question leads to its own topic', () => {
    for (const prompt of PROMPT_POOL) {
        assert.equal(topicOf(prompt.text), prompt.topic, `"${prompt.text}"`);
    }
});

test('every Timeline button leads to one of that era\'s topics', () => {
    for (const event of kb.timeline) {
        assert.ok(event.topics.includes(topicOf(event.promptQuestion)), `"${event.promptQuestion}" -> ${topicOf(event.promptQuestion)}`);
    }
});

test('client config only refers to topics that exist', () => {
    const referenced = [
        ...Object.keys(TOPIC_LINKS),
        ...Object.values(TOPIC_LINKS).flat(),
        ...Object.keys(TOPIC_ERAS),
        ...kb.timeline.flatMap((e) => e.topics),
        ...kb.askBack.questions.flatMap((q) => q.afterTopics),
    ];
    for (const id of referenced) assert.ok(topicIds.has(id), `unknown topic "${id}"`);
});

test('everyday questions reach the right topic', () => {
    const cases = {
        'When were you born?': 'birth_origins',
        'What year were you born?': 'birth_origins',
        'Where are you from?': 'birth_origins',
        'How old are you?': 'age',
        'How did you die?': 'death_prophecy',
        'Who won the battle?': 'battle_outcome',
        'How tall are you?': 'appearance',
        'Do you have a sister?': 'siblings',
        'Where are we?': 'camp_location',
        'What year is it?': 'year_date',
        'How big is your army?': 'army_size',
        'Do you speak Greek?': 'language',
        'What is your banner?': 'raven_banner',
        'Tell me about the Battle of Hastings': 'william_normandy',
        'What do you do for fun?': 'hobbies',
        'What is your favourite thing?': 'favourites',
        'What is your favourite food?': 'feasting_mead',
        'Tell me a joke': 'jokes',
        'Are you married?': 'family_elisiv',
        'Are you rich?': 'co_reign_magnus',
        'Why are you here?': 'england_stamford_bridge',
    };
    for (const [question, topic] of Object.entries(cases)) {
        assert.equal(topicOf(question), topic, `"${question}"`);
    }
});

test('innocent questions are not mistaken for insults', () => {
    for (const question of [
        'did you ever lose a battle?',
        'were you scared at stiklestad?',
        'were the danes weak?',
        'how old were you at stiklestad',
        'did you duel anyone',
    ]) {
        assert.notEqual(topicOf(question), 'insult_challenge', `"${question}"`);
    }
});

test('"Did you mean" finds topics from partial words', () => {
    assert.deepEqual(closestTopics('tell me about byzan', kb), ['varangian_conquests']);
    assert.deepEqual(closestTopics('what is a wyvern', kb), [], 'common words alone suggest nothing');
    assert.ok(closestTopics('tell me about the varangan gaurd', kb).includes('varangian_conquests'), 'typos');
    assert.ok(!closestTopics('you are a lose', kb).includes('insult_challenge'));
});
