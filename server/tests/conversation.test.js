// Run with:  npm test   (from the server folder)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { respond, capMessage, MAX_CHARS } from '../services/conversation.js';
import { MAX_CHARS as CLIENT_MAX_CHARS } from '../../client/src/constants/chatConfig.js';
import { logUnanswered, summariseUnanswered } from '../services/unansweredLog.js';

const kb = JSON.parse(fs.readFileSync(new URL('../responses.json', import.meta.url), 'utf-8'));

/** A tiny conversation driver: keeps memory and Harald's last reply between messages. */
function conversation(initialGreeting = 'Sit, traveler. State your name.') {
    let memory = null;
    let lastReply = initialGreeting;
    return {
        say(message) {
            const result = respond(message, kb, memory, lastReply);
            memory = result.memory;
            lastReply = result.reply;
            return result;
        },
        get memory() {
            return memory;
        },
    };
}

test('learns, recalls and changes the traveler\'s name', () => {
    const chat = conversation();
    assert.equal(chat.say('Sergey').matchedTopic, 'name_learned');
    assert.equal(chat.memory.name, 'Sergey');

    const recall = chat.say("what's my name?");
    assert.equal(recall.matchedTopic, 'name_recall');
    assert.match(recall.reply, /Sergey/);

    chat.say("I'm scared");
    assert.equal(chat.memory.name, 'Sergey', '"I\'m scared" is not a name');

    chat.say('my name is William');
    assert.equal(chat.memory.name, 'William', 'names that are also keywords are allowed when explicit');

    chat.say('my name is idiot');
    assert.equal(chat.memory.name, 'William', 'an insult is not a name');

    chat.say('what are the names of your sons');
    assert.equal(chat.memory.name, 'William');
});

test('gets angrier with each insult, refuses when furious, forgives an apology', () => {
    const chat = conversation();
    assert.equal(chat.say('you are an idiot').mood, 'irritated');
    assert.equal(chat.say('you stupid clown').mood, 'angry');
    chat.say('shut up');
    assert.equal(chat.say('loser').mood, 'furious');
    assert.equal(chat.say('tell me about longships').matchedTopic, 'refusal');

    const apology = chat.say("I'm sorry");
    assert.equal(apology.matchedTopic, 'apology');
    assert.equal(chat.memory.anger, 0);
    assert.equal(chat.say('tell me about longships').matchedTopic, 'longships_navigation');
});

test('is bored by the exact same question, but not by a reworded one', () => {
    const chat = conversation();
    chat.say('tell me about elisiv');
    assert.equal(chat.say('Tell me about Elisiv!').mood, 'bored');
    assert.equal(chat.say('who was your wife elisiv').matchedTopic, 'family_elisiv');
});

test('"tell me more" continues the last topic, then says when it has run out', () => {
    const chat = conversation();
    const first = chat.say('what happened at stiklestad');
    const second = chat.say('tell me more');
    assert.equal(second.matchedTopic, 'stiklestad_exile');
    assert.notEqual(second.reply, first.reply);
    assert.equal(chat.say('go on').matchedTopic, 'continuation_exhausted');
});

test('"tell me more" with nothing said yet', () => {
    assert.equal(conversation().say('tell me more').matchedTopic, 'continuation');
});

test('enough compliments unlock a secret story', () => {
    const chat = conversation();
    chat.say('you are amazing');
    chat.say('thank you');
    const third = chat.say('you are a legend');
    assert.equal(third.matchedTopic, 'secret');
    assert.equal(chat.memory.secretsTold, 1);
});

test('insults cost friendship', () => {
    const chat = conversation();
    chat.say('you are amazing');
    chat.say('thank you');
    chat.say('you idiot');
    assert.equal(chat.memory.friendship, 0);
});

test('asks a question back every few answers and reacts to yes/no', () => {
    const chat = conversation();
    const questions = ['how old are you', 'tell me about longships', 'what is your faith', 'do you fear death'];
    let last;
    for (const q of questions) last = chat.say(q);
    assert.ok(chat.memory.pendingQuestion, 'a question was asked back');
    assert.match(last.reply, /\?$/);

    const answer = chat.say('Yes, I have');
    assert.equal(answer.matchedTopic, 'ask_back_answer');
    assert.equal(chat.memory.pendingQuestion, null);
});

test('a new question instead of an answer is treated as a new question', () => {
    const chat = conversation();
    for (const q of ['how old are you', 'tell me about longships', 'what is your faith', 'do you fear death']) chat.say(q);
    assert.equal(chat.say('tell me about elisiv').matchedTopic, 'family_elisiv');
});

test('unknown questions are flagged and get suggestions', () => {
    const result = conversation().say('tell me about byzan');
    assert.equal(result.matchedTopic, 'fallback');
    assert.equal(result.unanswered, true);
    assert.ok(result.suggestTopics.includes('varangian_conquests'));
});

test('historian notes come with their topic', () => {
    const result = conversation().say('why are you called hardrada');
    assert.match(result.historianNote, /sagas/);
});

test('no {name} placeholders ever reach the visitor', () => {
    const chat = conversation();
    for (const msg of ['hello', 'you idiot', 'you idiot', 'sorry', 'what is my name', 'tell me more']) {
        assert.doesNotMatch(chat.say(msg).reply, /\{name\}/);
    }
});

test('long messages are capped at the character limit, same as the client', () => {
    assert.equal(MAX_CHARS, 250);
    assert.equal(CLIENT_MAX_CHARS, MAX_CHARS, 'client and server limits must match');
    assert.equal(capMessage('a'.repeat(400)).length, MAX_CHARS);
    assert.equal(capMessage('short question'), 'short question');
});

test('memory from the browser is sanitised', () => {
    const result = respond('hello', kb, { name: 123, anger: 'lots', askedQuestions: 'nope', heard: { greeting: ['x', 0] } });
    assert.equal(result.memory.name, null);
    assert.equal(result.memory.anger, 0);
    assert.ok(Array.isArray(result.memory.askedQuestions));
});

test('unanswered log groups repeated questions', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harald-log-'));
    const file = path.join(dir, 'unanswered.jsonl');
    logUnanswered('What is a snake?', file);
    logUnanswered('what is a snake', file);
    logUnanswered('Who is Batman?', file);
    await new Promise((resolve) => setTimeout(resolve, 200)); // writes are asynchronous

    const rows = summariseUnanswered(file);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].count, 2);
    fs.rmSync(dir, { recursive: true, force: true });
});
