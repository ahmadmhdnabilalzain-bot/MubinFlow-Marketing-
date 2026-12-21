#!/bin/sh
# A stand-in for the python of the captions job, for tests that must
# not download a model: the transcription job answers with a saved
# word list (captions-words-en.json or -ar.json, by --lang); anything
# else (the pysubs2 writer) runs on the real python (CAPTIONS_REAL_PYTHON,
# else python3).
here=$(dirname "$0")
case "$1" in
  *captions_job.py)
    case "$*" in
      *"--lang ar"*) tr -d "\n" < "$here/captions-words-ar.json"; echo ;;
      *) tr -d "\n" < "$here/captions-words-en.json"; echo ;;
    esac ;;
  *) exec "${CAPTIONS_REAL_PYTHON:-python3}" "$@" ;;
esac
