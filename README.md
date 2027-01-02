# Acute

acute is an ai assisted review platform for hack club, although it is not being used, and does not have all of the features of an actual review system.

after a ysws sends a project info via api to acute, an ai agent goes through the info, hackatime time, etc. to write a basic justification.

since it does not have hackatime admin token, it needs to be provided user's hackatime token.

## Features

 - Pushing and fetching projects
 - Shows user's previous ships on a project
 - Shows user's github stats - like prev. contributions, repos by language, etc.
 - Shares the data with agent, and generates justifications
 - Shows full user info on review page
 - Approve, reject, and request changes
 - Show previous ships on a project
 - See github commits with time spent on them, and time spent per file
 - Cost of review (AI tokens cost)
 - ...much more

## Stack

 - Ruby on Rails
 - React.js
 - Inertia on Rails
 - RubyLLM
 - Slack Ruby Client
 - Faraday

## API Calls

 - 