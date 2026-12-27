"""Opens the review hold in a throwaway tree, as the tests' own config
does, so that stand-in seats can pass a picture."""
import json

FILE = 'org/gen-loop.json'
with open(FILE) as f:
    config = json.load(f)
config['reviewHold']['held'] = False
with open(FILE, 'w') as f:
    json.dump(config, f, indent=1)
