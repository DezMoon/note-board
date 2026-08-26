# My work and Timelines

Documentation of my thought process, work and timelines for this challenge.

## What works

### CRUD

full functionality of crud.

### API Client
implemented an API client supporting the required endpoints...

### Note Board, Note Cards Loading

 Implemetned main note board component... and it's underlying features. 
 Loadable notes from the API, error state, retry button, empty state, displaying note title, displaying stored text.

### Order

order tests run as usual. The order of the notes is presented from left to right top to bottom.
Draging the note reorders the notes.

### Quickstart

The following work
- npm install
- npme run dev
- npm run test
- npm run build

## What's broken/missing

Some UX elemnts are not up to production standard... 
- The drag rotates the elements instead of dropping them in their corresponding order.

### Tests

- Cypress testing has not been implemented
- Full e2e testing


## Library Choices

I chose sortableJS becasue it was already in included, I had trouble as it was not rendering my board after i had already implemented it. After reading the documentation, it was an initialisation bug. 

I didn't have as much trouble with TipTap and DOMPurify as the documentation and online tutorials on them were fairly straightforward

For tiptap, after making it it's own component, consuming it was much easier than my earlier approach of implementing it within the note-card itself...

## Tradeoffs

- Attempted keyboard reorder, had to remove it as I did not have time to finish a working version. decided to focus on functional and non-functional requirements,
- I did not attempt any other bonus challenge.

## TIMESTAMP

00:51 
- Initial project overview...
- Going through project functional and non functional requirements...
- Understanding what is important and what is up to my choice...

The porject requires me mainly to have a Note rendering, Rich-text editing, and drag-drop functinality...


01:50
- creating foundations, api client, context,types
- types copied as they are
- implemented get, post, patch and delete api client...
- boardContext created providing an interface with sorted list of notes and other features


04:22
Implementing the core rendering the board, cards, text-editor and drag-drop features.
- main challenge was understanding how SortableJS and how TipTap libraries function...  
- Got a bug where the note cards were not rendering after implementing SortableJS, spent valuable time trying to fix it. (thought about not implementing sortablejs to focus on remaining  functionality...)
- 

04:42
Implemented sanitation, reoder tests, failed to implement cypress tests as I don't have time...

05:40
Spent the last few minutes trying to fix small bugs for functional reqiurements...

## How to run locally

Clone the repo

cd into th root directory

```bash
npm install

npm run dev
```
