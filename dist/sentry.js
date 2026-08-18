/*
    such sentry
    very sdk
    much observability
    wow
*/

"use strict";

var plainDoge = require('http');
var secureDoge = require('https');
var dice = require('crypto');

var theDsn;
var theDebug = false;

function sniff(dsn) {
    var halves = dsn.split('://');
    var scheme = halves[0];
    var rest = halves[1];
    var sides = rest.split('@');
    var key = sides[0];
    var tail = sides[1];
    var cut = tail.lastIndexOf('/');
    var project = tail.slice(cut + 1);
    var hostport = tail.slice(0, cut);
    var bits = hostport.split(':');
    var host = bits[0];
    var port = bits[1];
    if (!port) {
        port = 80;
        if (scheme === 'https') {
            port = 443;
        }
    }
    return {
        'scheme': scheme,
        'key': key,
        'host': host,
        'port': port,
        'project': project
    };
}

function newEventId() {
    var bytes = dice.randomBytes(16);
    var id = bytes.toString('hex');
    return id;
}

function rightNow() {
    var ms = Date.now();
    var secs = ms / 1000;
    var stamp = Math.floor(secs);
    return stamp;
}

/*
    v8 prints the crashing frame first. sentry wants it last.
    so we walk the stack top-down and hand back the reverse.
*/
function sniffFrames(stack) {
    var frames = [];
    if (!stack) {
        return frames;
    }
    var lines = stack.split('\n');
    var i;
    for (i = 1; i < lines.length; i += 1) {
        var raw = lines[i];
        var line = raw.trim();
        var lead = line.indexOf('at ');
        if (lead === 0) {
            var rest = line.slice(3);
            var doer = '<anonymous>';
            var spot = rest;
            var wrapped = rest.endsWith(')');
            if (wrapped) {
                var open = rest.lastIndexOf('(');
                if (open > -1) {
                    var head = rest.slice(0, open);
                    doer = head.trim();
                    var stop = rest.length - 1;
                    spot = rest.slice(open + 1, stop);
                }
            }
            var colB = spot.lastIndexOf(':');
            var look = colB - 1;
            var colA = spot.lastIndexOf(':', look);
            if (colA > -1) {
                var den = spot.slice(0, colA);
                var digits = spot.slice(colA + 1, colB);
                var lineno = parseInt(digits, 10);
                var frame = {
                    'filename': den,
                    'function': doer,
                    'lineno': lineno
                };
                frames.push(frame);
            }
        }
    }
    frames.reverse();
    return frames;
}

function wrapEnvelope(id, event) {
    var lid = JSON.stringify({
        'event_id': id
    });
    var tag = JSON.stringify({
        'type': 'event'
    });
    var meat = JSON.stringify(event);
    return lid + '\n' + tag + '\n' + meat + '\n';
}

/*
    everything this function says, it says on stderr, and only when something
    is actually wrong. a library that natters on stdout wrecks its host.
*/
function shipIt(event, done) {
    if (!theDsn) {
        console.error('such unconfigured. plz init first. very sad');
        if (done) {
            var nope = Error('sentry-dogescript: plz init first');
            done(nope);
        }
        return;
    }

    var id = event.event_id;
    var envelope = wrapEnvelope(id, event);
    var heft = Buffer.byteLength(envelope, 'utf8');

    var badge = 'Sentry sentry_version=7, sentry_key=';
    badge = badge + theDsn.key;
    badge = badge + ', sentry_client=sentry.dogescript/0.1.0';

    var headers = {
        'Content-Type': 'application/x-sentry-envelope',
        'Content-Length': heft,
        'X-Sentry-Auth': badge,
        'Connection': 'close'
    };

    var trail = '/api/';
    trail = trail + theDsn.project;
    trail = trail + '/envelope/';

    var opts = {
        'hostname': theDsn.host,
        'port': theDsn.port,
        'path': trail,
        'method': 'POST',
        'headers': headers
    };

    var rocket = plainDoge;
    if (theDsn.scheme === 'https') {
        rocket = secureDoge;
    }

    var req = rocket.request(opts, function(res) {
        var bark = '';
        res.setEncoding('utf8');
        res.on('data', function(crumb) {
            bark = bark + crumb;
        })
        res.on('end', function(fin) {
            if (theDebug) {
                var howl = 'wow. sentry sez ';
                howl = howl + res.statusCode;
                howl = howl + ' ';
                howl = howl + bark;
                console.error(howl);
            }
            if (done) {
                done(null, res.statusCode, bark);
            }
        })
    })

    req.on('error', function(boom) {
        var whimper = 'very network. much broken. sentry send failed: ';
        whimper = whimper + boom.message;
        console.error(whimper);
        if (done) {
            done(boom);
        }
    })

    req.write(envelope);
    req.end();
}

function init(dsn, opts) {
    theDsn = sniff(dsn);
    theDebug = false;
    if (opts) {
        theDebug = opts.debug;
    }
    return theDsn;
}

function captureMessage(text, done) {
    var id = newEventId();
    var stamp = rightNow();
    var event = {
        'event_id': id,
        'platform': 'other',
        'level': 'info',
        'timestamp': stamp,
        'logentry': {
            'formatted': text
        }
    };
    shipIt(event, done);
    return id;
}

/*
    dogescript has no try/catch, so it cannot corner an error itself.
    hand it one and it reads the thing just fine. much delegation.
*/
function captureException(err, done) {
    var id = newEventId();
    var stamp = rightNow();
    var kind = err.name;
    var gripe = err.message;
    var shibe = {
        'type': kind,
        'value': gripe
    };

    var stack = err.stack;
    var frames = sniffFrames(stack);
    if (frames.length > 0) {
        shibe.stacktrace = {
            'frames': frames
        };
    }

    var event = {
        'event_id': id,
        'platform': 'other',
        'level': 'error',
        'timestamp': stamp,
        'exception': {
            'values': [shibe]
        }
    };
    shipIt(event, done);
    return id;
}

module.exports.init = init
module.exports.captureMessage = captureMessage
module.exports.captureException = captureException
