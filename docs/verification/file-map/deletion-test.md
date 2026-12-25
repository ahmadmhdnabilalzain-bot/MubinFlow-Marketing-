# Deletion test: script ready, not yet run on this list

Run it on the final version, before anything is deleted:

    npm run files:deltest -- <scratch-folder>

It makes two copies of HEAD, deletes the list in one, then runs the
web build, typecheck and every suite that reads files on both, and
prints what differs. GitHub's check runs the rest on a branch.
An earlier run, on an older list, did not pass.
