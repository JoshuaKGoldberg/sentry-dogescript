quiet
    such sentry
    very sdk
    much observability
    wow
loud

trained

so http as plainDoge
so https as secureDoge
so crypto as dice

very theDsn
very theDebug is false

such sniff much dsn
    very halves is dsn dose split with '://'
    very scheme is halves levl 0
    very rest is halves levl 1
    very sides is rest dose split with '@'
    very key is sides levl 0
    very tail is sides levl 1
    very cut is tail dose lastIndexOf with '/'
    very project is tail dose slice with cut+1
    very hostport is tail dose slice with 0 cut
    very bits is hostport dose split with ':'
    very host is bits levl 0
    very port is bits levl 1
    notrly port
        port is 80
        rly scheme same 'https'
            port is 443
        wow
    wow
wow {'scheme': scheme, 'key': key, 'host': host, 'port': port, 'project': project}

such newEventId
    very bytes is dice dose randomBytes with 16
    very id is bytes dose toString with 'hex'
wow id

such rightNow
    very ms is Date dose now
    very secs is ms / 1000
    very stamp is Math dose floor with secs
wow stamp

quiet
    v8 prints the crashing frame first. sentry wants it last.
    so we walk the stack top-down and hand back the reverse.
loud
such sniffFrames much stack
    very frames is []
    notrly stack
        amaze frames
    wow
    very lines is stack dose split with '\n'
    very i
    much i as 1 next i smaller lines.length next i more 1
        very raw is lines levl i
        very line is raw dose trim
        very lead is line dose indexOf with 'at '
        rly lead same 0
            very rest is line dose slice with 3
            very doer is '<anonymous>'
            very spot is rest
            very wrapped is rest dose endsWith with ')'
            rly wrapped
                very open is rest dose lastIndexOf with '('
                rly open bigger -1
                    very head is rest dose slice with 0 open
                    doer is head dose trim
                    very stop is rest.length - 1
                    spot is rest dose slice with open+1 stop
                wow
            wow
            very colB is spot dose lastIndexOf with ':'
            very look is colB - 1
            very colA is spot dose lastIndexOf with ':' look
            rly colA bigger -1
                very den is spot dose slice with 0 colA
                very digits is spot dose slice with colA+1 colB
                very lineno is plz parseInt with digits 10
                very frame is {'filename': den, 'function': doer, 'lineno': lineno}
                frames dose push with frame
            wow
        wow
    wow
    frames dose reverse
wow frames

such wrapEnvelope much id event
    very lid is JSON dose stringify with {'event_id': id}
    very tag is JSON dose stringify with {'type': 'event'}
    very meat is JSON dose stringify with event
wow lid + '\n' + tag + '\n' + meat + '\n'

quiet
    everything this function says, it says on stderr, and only when something
    is actually wrong. a library that natters on stdout wrecks its host.
loud
such shipIt much event done
    notrly theDsn
        plz console.error with 'such unconfigured. plz init first. very sad'
        rly done
            very nope is plz Error with 'sentry-dogescript: plz init first'
            plz done with nope
        wow
        amaze
    wow

    very id is event giv event_id
    very envelope is plz wrapEnvelope with id event
    very heft is Buffer dose byteLength with envelope 'utf8'

    very badge is 'Sentry sentry_version=7, sentry_key='
    badge is badge + theDsn giv key
    badge is badge + ', sentry_client=sentry.dogescript/0.1.0'

    very headers is {'Content-Type': 'application/x-sentry-envelope', 'Content-Length': heft, 'X-Sentry-Auth': badge, 'Connection': 'close'}

    very trail is '/api/'
    trail is trail + theDsn giv project
    trail is trail + '/envelope/'

    very opts is {'hostname': theDsn giv host, 'port': theDsn giv port, 'path': trail, 'method': 'POST', 'headers': headers}

    very rocket is plainDoge
    rly theDsn giv scheme same 'https'
        rocket is secureDoge
    wow

    very req is rocket dose request with opts much res
        very bark is ''
        res dose setEncoding with 'utf8'
        res dose on with 'data' much crumb
            bark is bark + crumb
        wow&
        res dose on with 'end' much fin
            rly theDebug
                very howl is 'wow. sentry sez '
                howl is howl + res.statusCode
                howl is howl + ' '
                howl is howl + bark
                plz console.error with howl
            wow
            rly done
                plz done with null res.statusCode bark
            wow
        wow&
    wow&

    req dose on with 'error' much boom
        very whimper is 'very network. much broken. sentry send failed: '
        whimper is whimper + boom.message
        plz console.error with whimper
        rly done
            plz done with boom
        wow
    wow&

    req dose write with envelope
    req dose end
wow

such init much dsn opts
    theDsn is plz sniff with dsn
    theDebug is false
    rly opts
        theDebug is opts giv debug
    wow
wow theDsn

such captureMessage much text done
    very id is plz newEventId
    very stamp is plz rightNow
    very event is {'event_id': id, 'platform': 'other', 'level': 'info', 'timestamp': stamp, 'logentry': {'formatted': text}}
    plz shipIt with event done
wow id

quiet
    dogescript has no try/catch, so it cannot corner an error itself.
    hand it one and it reads the thing just fine. much delegation.
loud
such captureException much err done
    very id is plz newEventId
    very stamp is plz rightNow
    very kind is err giv name
    very gripe is err giv message
    very shibe is {'type': kind, 'value': gripe}

    very stack is err giv stack
    very frames is plz sniffFrames with stack
    rly frames.length bigger 0
        shibe giv stacktrace is {'frames': frames}
    wow

    very event is {'event_id': id, 'platform': 'other', 'level': 'error', 'timestamp': stamp, 'exception': {'values': [shibe]}}
    plz shipIt with event done
wow id

woof init be init
woof captureMessage be captureMessage
woof captureException be captureException
