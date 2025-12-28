# TODO

## Styling and layout
 - [ ] update revelance score, catagory and collection to all be in one line
 - [ ] Add Picture Section to the left of the results field

## TypeFlow
 - [ ] add typeflow to foxinsearch

## Javasript Utils
 - [ ] add DebugWriter for Console logging
 - [ ] add lsm for local search keyworks cache
 - [ ] add Momery for drag position and bar toggle status
   - [ ] props: dragposition, dragbarstatus

## Readme
 - [ ] Update readme to reflect property changes, collections and `nav_enabled` default if not provided is true instead of false
   - [ ] nav_enabled: false must be set for foxinsearch to bypass pages


## FIXES
 - EventLisenter for close search results when clicked i belive looks for the inner results, and as such advanced fileds drop down when click also closed window
   - FIXED: Change Event Listener Element to parent of Foxin Search Results.

## Themes
   - settle on method to load css theme styles ether via CDN or embeded into FoxinSearch