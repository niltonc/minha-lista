# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.





## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createList, updateList, deleteList, addGift, updateGift, deleteGift, deleteRsvp, addContribution, addRsvp, myLists } from '@minha-lista/dataconnect';


// Operation CreateList:  For variables, look at type CreateListVars in ../index.d.ts
const { data } = await CreateList(dataConnect, createListVars);

// Operation UpdateList:  For variables, look at type UpdateListVars in ../index.d.ts
const { data } = await UpdateList(dataConnect, updateListVars);

// Operation DeleteList:  For variables, look at type DeleteListVars in ../index.d.ts
const { data } = await DeleteList(dataConnect, deleteListVars);

// Operation AddGift:  For variables, look at type AddGiftVars in ../index.d.ts
const { data } = await AddGift(dataConnect, addGiftVars);

// Operation UpdateGift:  For variables, look at type UpdateGiftVars in ../index.d.ts
const { data } = await UpdateGift(dataConnect, updateGiftVars);

// Operation DeleteGift:  For variables, look at type DeleteGiftVars in ../index.d.ts
const { data } = await DeleteGift(dataConnect, deleteGiftVars);

// Operation DeleteRsvp:  For variables, look at type DeleteRsvpVars in ../index.d.ts
const { data } = await DeleteRsvp(dataConnect, deleteRsvpVars);

// Operation AddContribution:  For variables, look at type AddContributionVars in ../index.d.ts
const { data } = await AddContribution(dataConnect, addContributionVars);

// Operation AddRsvp:  For variables, look at type AddRsvpVars in ../index.d.ts
const { data } = await AddRsvp(dataConnect, addRsvpVars);

// Operation MyLists: 
const { data } = await MyLists(dataConnect);


```