# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `app`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*MyLists*](#mylists)
  - [*OwnerList*](#ownerlist)
  - [*SlugTaken*](#slugtaken)
  - [*PublicList*](#publiclist)
- [**Mutations**](#mutations)
  - [*CreateList*](#createlist)
  - [*UpdateList*](#updatelist)
  - [*DeleteList*](#deletelist)
  - [*AddGift*](#addgift)
  - [*UpdateGift*](#updategift)
  - [*DeleteGift*](#deletegift)
  - [*DeleteRsvp*](#deletersvp)
  - [*AddContribution*](#addcontribution)
  - [*AddRsvp*](#addrsvp)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `app`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@minha-lista/dataconnect` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@minha-lista/dataconnect';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@minha-lista/dataconnect';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `app` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## MyLists
You can execute the `MyLists` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
myLists(options?: ExecuteQueryOptions): QueryPromise<MyListsData, undefined>;

interface MyListsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<MyListsData, undefined>;
}
export const myListsRef: MyListsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
myLists(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<MyListsData, undefined>;

interface MyListsRef {
  ...
  (dc: DataConnect): QueryRef<MyListsData, undefined>;
}
export const myListsRef: MyListsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the myListsRef:
```typescript
const name = myListsRef.operationName;
console.log(name);
```

### Variables
The `MyLists` query has no variables.
### Return Type
Recall that executing the `MyLists` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `MyListsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface MyListsData {
  giftLists: ({
    id: UUIDString;
    slug: string;
    title: string;
    eventType: string;
    eventDate?: DateString | null;
    location: string;
    description: string;
    theme: string;
    rsvpEnabled: boolean;
    surprise: boolean;
    createdAt: TimestampString;
    gifts: ({
      id: UUIDString;
      name: string;
      emoji: string;
      priceCents: number;
      mode: string;
      contributions: ({
        id: UUIDString;
        amountCents: number;
      } & Contribution_Key)[];
    } & Gift_Key)[];
    rsvps: ({
      id: UUIDString;
      attending: boolean;
      companions: number;
    } & Rsvp_Key)[];
  } & GiftList_Key)[];
}
```
### Using `MyLists`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, myLists } from '@minha-lista/dataconnect';


// Call the `myLists()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await myLists();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await myLists(dataConnect);

console.log(data.giftLists);

// Or, you can use the `Promise` API.
myLists().then((response) => {
  const data = response.data;
  console.log(data.giftLists);
});
```

### Using `MyLists`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, myListsRef } from '@minha-lista/dataconnect';


// Call the `myListsRef()` function to get a reference to the query.
const ref = myListsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = myListsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.giftLists);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.giftLists);
});
```

## OwnerList
You can execute the `OwnerList` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
ownerList(vars: OwnerListVariables, options?: ExecuteQueryOptions): QueryPromise<OwnerListData, OwnerListVariables>;

interface OwnerListRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: OwnerListVariables): QueryRef<OwnerListData, OwnerListVariables>;
}
export const ownerListRef: OwnerListRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
ownerList(dc: DataConnect, vars: OwnerListVariables, options?: ExecuteQueryOptions): QueryPromise<OwnerListData, OwnerListVariables>;

interface OwnerListRef {
  ...
  (dc: DataConnect, vars: OwnerListVariables): QueryRef<OwnerListData, OwnerListVariables>;
}
export const ownerListRef: OwnerListRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the ownerListRef:
```typescript
const name = ownerListRef.operationName;
console.log(name);
```

### Variables
The `OwnerList` query requires an argument of type `OwnerListVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface OwnerListVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `OwnerList` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `OwnerListData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface OwnerListData {
  giftLists: ({
    id: UUIDString;
    slug: string;
    title: string;
    eventType: string;
    eventDate?: DateString | null;
    location: string;
    description: string;
    theme: string;
    rsvpEnabled: boolean;
    surprise: boolean;
    pixKey?: string | null;
    pixName?: string | null;
    pixCity?: string | null;
    createdAt: TimestampString;
    gifts: ({
      id: UUIDString;
      name: string;
      emoji: string;
      priceCents: number;
      mode: string;
      storeUrl?: string | null;
      imageUrl?: string | null;
      note?: string | null;
      position: number;
      contributions: ({
        id: UUIDString;
        guestName: string;
        message: string;
        amountCents: number;
        method: string;
        createdAt: TimestampString;
      } & Contribution_Key)[];
    } & Gift_Key)[];
    rsvps: ({
      id: UUIDString;
      name: string;
      attending: boolean;
      companions: number;
      message: string;
      createdAt: TimestampString;
    } & Rsvp_Key)[];
  } & GiftList_Key)[];
}
```
### Using `OwnerList`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, ownerList, OwnerListVariables } from '@minha-lista/dataconnect';

// The `OwnerList` query requires an argument of type `OwnerListVariables`:
const ownerListVars: OwnerListVariables = {
  id: ..., 
};

// Call the `ownerList()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await ownerList(ownerListVars);
// Variables can be defined inline as well.
const { data } = await ownerList({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await ownerList(dataConnect, ownerListVars);

console.log(data.giftLists);

// Or, you can use the `Promise` API.
ownerList(ownerListVars).then((response) => {
  const data = response.data;
  console.log(data.giftLists);
});
```

### Using `OwnerList`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, ownerListRef, OwnerListVariables } from '@minha-lista/dataconnect';

// The `OwnerList` query requires an argument of type `OwnerListVariables`:
const ownerListVars: OwnerListVariables = {
  id: ..., 
};

// Call the `ownerListRef()` function to get a reference to the query.
const ref = ownerListRef(ownerListVars);
// Variables can be defined inline as well.
const ref = ownerListRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = ownerListRef(dataConnect, ownerListVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.giftLists);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.giftLists);
});
```

## SlugTaken
You can execute the `SlugTaken` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
slugTaken(vars: SlugTakenVariables, options?: ExecuteQueryOptions): QueryPromise<SlugTakenData, SlugTakenVariables>;

interface SlugTakenRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: SlugTakenVariables): QueryRef<SlugTakenData, SlugTakenVariables>;
}
export const slugTakenRef: SlugTakenRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
slugTaken(dc: DataConnect, vars: SlugTakenVariables, options?: ExecuteQueryOptions): QueryPromise<SlugTakenData, SlugTakenVariables>;

interface SlugTakenRef {
  ...
  (dc: DataConnect, vars: SlugTakenVariables): QueryRef<SlugTakenData, SlugTakenVariables>;
}
export const slugTakenRef: SlugTakenRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the slugTakenRef:
```typescript
const name = slugTakenRef.operationName;
console.log(name);
```

### Variables
The `SlugTaken` query requires an argument of type `SlugTakenVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface SlugTakenVariables {
  slug: string;
}
```
### Return Type
Recall that executing the `SlugTaken` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SlugTakenData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface SlugTakenData {
  giftLists: ({
    id: UUIDString;
  } & GiftList_Key)[];
}
```
### Using `SlugTaken`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, slugTaken, SlugTakenVariables } from '@minha-lista/dataconnect';

// The `SlugTaken` query requires an argument of type `SlugTakenVariables`:
const slugTakenVars: SlugTakenVariables = {
  slug: ..., 
};

// Call the `slugTaken()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await slugTaken(slugTakenVars);
// Variables can be defined inline as well.
const { data } = await slugTaken({ slug: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await slugTaken(dataConnect, slugTakenVars);

console.log(data.giftLists);

// Or, you can use the `Promise` API.
slugTaken(slugTakenVars).then((response) => {
  const data = response.data;
  console.log(data.giftLists);
});
```

### Using `SlugTaken`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, slugTakenRef, SlugTakenVariables } from '@minha-lista/dataconnect';

// The `SlugTaken` query requires an argument of type `SlugTakenVariables`:
const slugTakenVars: SlugTakenVariables = {
  slug: ..., 
};

// Call the `slugTakenRef()` function to get a reference to the query.
const ref = slugTakenRef(slugTakenVars);
// Variables can be defined inline as well.
const ref = slugTakenRef({ slug: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = slugTakenRef(dataConnect, slugTakenVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.giftLists);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.giftLists);
});
```

## PublicList
You can execute the `PublicList` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
publicList(vars: PublicListVariables, options?: ExecuteQueryOptions): QueryPromise<PublicListData, PublicListVariables>;

interface PublicListRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: PublicListVariables): QueryRef<PublicListData, PublicListVariables>;
}
export const publicListRef: PublicListRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
publicList(dc: DataConnect, vars: PublicListVariables, options?: ExecuteQueryOptions): QueryPromise<PublicListData, PublicListVariables>;

interface PublicListRef {
  ...
  (dc: DataConnect, vars: PublicListVariables): QueryRef<PublicListData, PublicListVariables>;
}
export const publicListRef: PublicListRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the publicListRef:
```typescript
const name = publicListRef.operationName;
console.log(name);
```

### Variables
The `PublicList` query requires an argument of type `PublicListVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface PublicListVariables {
  slug: string;
}
```
### Return Type
Recall that executing the `PublicList` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `PublicListData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface PublicListData {
  giftLists: ({
    id: UUIDString;
    slug: string;
    title: string;
    eventType: string;
    eventDate?: DateString | null;
    location: string;
    description: string;
    theme: string;
    rsvpEnabled: boolean;
    pixKey?: string | null;
    pixName?: string | null;
    pixCity?: string | null;
    gifts: ({
      id: UUIDString;
      name: string;
      emoji: string;
      priceCents: number;
      mode: string;
      storeUrl?: string | null;
      imageUrl?: string | null;
      note?: string | null;
      contributions: ({
        id: UUIDString;
        amountCents: number;
      } & Contribution_Key)[];
    } & Gift_Key)[];
  } & GiftList_Key)[];
}
```
### Using `PublicList`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, publicList, PublicListVariables } from '@minha-lista/dataconnect';

// The `PublicList` query requires an argument of type `PublicListVariables`:
const publicListVars: PublicListVariables = {
  slug: ..., 
};

// Call the `publicList()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await publicList(publicListVars);
// Variables can be defined inline as well.
const { data } = await publicList({ slug: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await publicList(dataConnect, publicListVars);

console.log(data.giftLists);

// Or, you can use the `Promise` API.
publicList(publicListVars).then((response) => {
  const data = response.data;
  console.log(data.giftLists);
});
```

### Using `PublicList`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, publicListRef, PublicListVariables } from '@minha-lista/dataconnect';

// The `PublicList` query requires an argument of type `PublicListVariables`:
const publicListVars: PublicListVariables = {
  slug: ..., 
};

// Call the `publicListRef()` function to get a reference to the query.
const ref = publicListRef(publicListVars);
// Variables can be defined inline as well.
const ref = publicListRef({ slug: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = publicListRef(dataConnect, publicListVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.giftLists);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.giftLists);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `app` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateList
You can execute the `CreateList` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createList(vars: CreateListVariables): MutationPromise<CreateListData, CreateListVariables>;

interface CreateListRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateListVariables): MutationRef<CreateListData, CreateListVariables>;
}
export const createListRef: CreateListRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createList(dc: DataConnect, vars: CreateListVariables): MutationPromise<CreateListData, CreateListVariables>;

interface CreateListRef {
  ...
  (dc: DataConnect, vars: CreateListVariables): MutationRef<CreateListData, CreateListVariables>;
}
export const createListRef: CreateListRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createListRef:
```typescript
const name = createListRef.operationName;
console.log(name);
```

### Variables
The `CreateList` mutation requires an argument of type `CreateListVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateListVariables {
  slug: string;
  title: string;
  eventType: string;
  eventDate?: DateString | null;
  location: string;
  description: string;
  theme: string;
}
```
### Return Type
Recall that executing the `CreateList` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateListData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateListData {
  giftList_insert: GiftList_Key;
}
```
### Using `CreateList`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createList, CreateListVariables } from '@minha-lista/dataconnect';

// The `CreateList` mutation requires an argument of type `CreateListVariables`:
const createListVars: CreateListVariables = {
  slug: ..., 
  title: ..., 
  eventType: ..., 
  eventDate: ..., // optional
  location: ..., 
  description: ..., 
  theme: ..., 
};

// Call the `createList()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createList(createListVars);
// Variables can be defined inline as well.
const { data } = await createList({ slug: ..., title: ..., eventType: ..., eventDate: ..., location: ..., description: ..., theme: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createList(dataConnect, createListVars);

console.log(data.giftList_insert);

// Or, you can use the `Promise` API.
createList(createListVars).then((response) => {
  const data = response.data;
  console.log(data.giftList_insert);
});
```

### Using `CreateList`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createListRef, CreateListVariables } from '@minha-lista/dataconnect';

// The `CreateList` mutation requires an argument of type `CreateListVariables`:
const createListVars: CreateListVariables = {
  slug: ..., 
  title: ..., 
  eventType: ..., 
  eventDate: ..., // optional
  location: ..., 
  description: ..., 
  theme: ..., 
};

// Call the `createListRef()` function to get a reference to the mutation.
const ref = createListRef(createListVars);
// Variables can be defined inline as well.
const ref = createListRef({ slug: ..., title: ..., eventType: ..., eventDate: ..., location: ..., description: ..., theme: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createListRef(dataConnect, createListVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.giftList_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.giftList_insert);
});
```

## UpdateList
You can execute the `UpdateList` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateList(vars: UpdateListVariables): MutationPromise<UpdateListData, UpdateListVariables>;

interface UpdateListRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateListVariables): MutationRef<UpdateListData, UpdateListVariables>;
}
export const updateListRef: UpdateListRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateList(dc: DataConnect, vars: UpdateListVariables): MutationPromise<UpdateListData, UpdateListVariables>;

interface UpdateListRef {
  ...
  (dc: DataConnect, vars: UpdateListVariables): MutationRef<UpdateListData, UpdateListVariables>;
}
export const updateListRef: UpdateListRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateListRef:
```typescript
const name = updateListRef.operationName;
console.log(name);
```

### Variables
The `UpdateList` mutation requires an argument of type `UpdateListVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateListVariables {
  id: UUIDString;
  title?: string | null;
  eventDate?: DateString | null;
  location?: string | null;
  description?: string | null;
  theme?: string | null;
  rsvpEnabled?: boolean | null;
  surprise?: boolean | null;
  pixKey?: string | null;
  pixName?: string | null;
  pixCity?: string | null;
}
```
### Return Type
Recall that executing the `UpdateList` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateListData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateListData {
  giftList_updateMany: number;
}
```
### Using `UpdateList`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateList, UpdateListVariables } from '@minha-lista/dataconnect';

// The `UpdateList` mutation requires an argument of type `UpdateListVariables`:
const updateListVars: UpdateListVariables = {
  id: ..., 
  title: ..., // optional
  eventDate: ..., // optional
  location: ..., // optional
  description: ..., // optional
  theme: ..., // optional
  rsvpEnabled: ..., // optional
  surprise: ..., // optional
  pixKey: ..., // optional
  pixName: ..., // optional
  pixCity: ..., // optional
};

// Call the `updateList()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateList(updateListVars);
// Variables can be defined inline as well.
const { data } = await updateList({ id: ..., title: ..., eventDate: ..., location: ..., description: ..., theme: ..., rsvpEnabled: ..., surprise: ..., pixKey: ..., pixName: ..., pixCity: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateList(dataConnect, updateListVars);

console.log(data.giftList_updateMany);

// Or, you can use the `Promise` API.
updateList(updateListVars).then((response) => {
  const data = response.data;
  console.log(data.giftList_updateMany);
});
```

### Using `UpdateList`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateListRef, UpdateListVariables } from '@minha-lista/dataconnect';

// The `UpdateList` mutation requires an argument of type `UpdateListVariables`:
const updateListVars: UpdateListVariables = {
  id: ..., 
  title: ..., // optional
  eventDate: ..., // optional
  location: ..., // optional
  description: ..., // optional
  theme: ..., // optional
  rsvpEnabled: ..., // optional
  surprise: ..., // optional
  pixKey: ..., // optional
  pixName: ..., // optional
  pixCity: ..., // optional
};

// Call the `updateListRef()` function to get a reference to the mutation.
const ref = updateListRef(updateListVars);
// Variables can be defined inline as well.
const ref = updateListRef({ id: ..., title: ..., eventDate: ..., location: ..., description: ..., theme: ..., rsvpEnabled: ..., surprise: ..., pixKey: ..., pixName: ..., pixCity: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateListRef(dataConnect, updateListVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.giftList_updateMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.giftList_updateMany);
});
```

## DeleteList
You can execute the `DeleteList` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteList(vars: DeleteListVariables): MutationPromise<DeleteListData, DeleteListVariables>;

interface DeleteListRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteListVariables): MutationRef<DeleteListData, DeleteListVariables>;
}
export const deleteListRef: DeleteListRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteList(dc: DataConnect, vars: DeleteListVariables): MutationPromise<DeleteListData, DeleteListVariables>;

interface DeleteListRef {
  ...
  (dc: DataConnect, vars: DeleteListVariables): MutationRef<DeleteListData, DeleteListVariables>;
}
export const deleteListRef: DeleteListRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteListRef:
```typescript
const name = deleteListRef.operationName;
console.log(name);
```

### Variables
The `DeleteList` mutation requires an argument of type `DeleteListVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteListVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteList` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteListData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteListData {
  giftList_deleteMany: number;
}
```
### Using `DeleteList`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteList, DeleteListVariables } from '@minha-lista/dataconnect';

// The `DeleteList` mutation requires an argument of type `DeleteListVariables`:
const deleteListVars: DeleteListVariables = {
  id: ..., 
};

// Call the `deleteList()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteList(deleteListVars);
// Variables can be defined inline as well.
const { data } = await deleteList({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteList(dataConnect, deleteListVars);

console.log(data.giftList_deleteMany);

// Or, you can use the `Promise` API.
deleteList(deleteListVars).then((response) => {
  const data = response.data;
  console.log(data.giftList_deleteMany);
});
```

### Using `DeleteList`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteListRef, DeleteListVariables } from '@minha-lista/dataconnect';

// The `DeleteList` mutation requires an argument of type `DeleteListVariables`:
const deleteListVars: DeleteListVariables = {
  id: ..., 
};

// Call the `deleteListRef()` function to get a reference to the mutation.
const ref = deleteListRef(deleteListVars);
// Variables can be defined inline as well.
const ref = deleteListRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteListRef(dataConnect, deleteListVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.giftList_deleteMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.giftList_deleteMany);
});
```

## AddGift
You can execute the `AddGift` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addGift(vars: AddGiftVariables): MutationPromise<AddGiftData, AddGiftVariables>;

interface AddGiftRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddGiftVariables): MutationRef<AddGiftData, AddGiftVariables>;
}
export const addGiftRef: AddGiftRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addGift(dc: DataConnect, vars: AddGiftVariables): MutationPromise<AddGiftData, AddGiftVariables>;

interface AddGiftRef {
  ...
  (dc: DataConnect, vars: AddGiftVariables): MutationRef<AddGiftData, AddGiftVariables>;
}
export const addGiftRef: AddGiftRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addGiftRef:
```typescript
const name = addGiftRef.operationName;
console.log(name);
```

### Variables
The `AddGift` mutation requires an argument of type `AddGiftVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddGiftVariables {
  listId: UUIDString;
  name: string;
  emoji: string;
  priceCents: number;
  mode: string;
  storeUrl?: string | null;
  imageUrl?: string | null;
  note?: string | null;
  position: number;
}
```
### Return Type
Recall that executing the `AddGift` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddGiftData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddGiftData {
  gift_insert: Gift_Key;
}
```
### Using `AddGift`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addGift, AddGiftVariables } from '@minha-lista/dataconnect';

// The `AddGift` mutation requires an argument of type `AddGiftVariables`:
const addGiftVars: AddGiftVariables = {
  listId: ..., 
  name: ..., 
  emoji: ..., 
  priceCents: ..., 
  mode: ..., 
  storeUrl: ..., // optional
  imageUrl: ..., // optional
  note: ..., // optional
  position: ..., 
};

// Call the `addGift()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addGift(addGiftVars);
// Variables can be defined inline as well.
const { data } = await addGift({ listId: ..., name: ..., emoji: ..., priceCents: ..., mode: ..., storeUrl: ..., imageUrl: ..., note: ..., position: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addGift(dataConnect, addGiftVars);

console.log(data.gift_insert);

// Or, you can use the `Promise` API.
addGift(addGiftVars).then((response) => {
  const data = response.data;
  console.log(data.gift_insert);
});
```

### Using `AddGift`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addGiftRef, AddGiftVariables } from '@minha-lista/dataconnect';

// The `AddGift` mutation requires an argument of type `AddGiftVariables`:
const addGiftVars: AddGiftVariables = {
  listId: ..., 
  name: ..., 
  emoji: ..., 
  priceCents: ..., 
  mode: ..., 
  storeUrl: ..., // optional
  imageUrl: ..., // optional
  note: ..., // optional
  position: ..., 
};

// Call the `addGiftRef()` function to get a reference to the mutation.
const ref = addGiftRef(addGiftVars);
// Variables can be defined inline as well.
const ref = addGiftRef({ listId: ..., name: ..., emoji: ..., priceCents: ..., mode: ..., storeUrl: ..., imageUrl: ..., note: ..., position: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addGiftRef(dataConnect, addGiftVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.gift_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.gift_insert);
});
```

## UpdateGift
You can execute the `UpdateGift` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateGift(vars: UpdateGiftVariables): MutationPromise<UpdateGiftData, UpdateGiftVariables>;

interface UpdateGiftRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateGiftVariables): MutationRef<UpdateGiftData, UpdateGiftVariables>;
}
export const updateGiftRef: UpdateGiftRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateGift(dc: DataConnect, vars: UpdateGiftVariables): MutationPromise<UpdateGiftData, UpdateGiftVariables>;

interface UpdateGiftRef {
  ...
  (dc: DataConnect, vars: UpdateGiftVariables): MutationRef<UpdateGiftData, UpdateGiftVariables>;
}
export const updateGiftRef: UpdateGiftRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateGiftRef:
```typescript
const name = updateGiftRef.operationName;
console.log(name);
```

### Variables
The `UpdateGift` mutation requires an argument of type `UpdateGiftVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateGiftVariables {
  id: UUIDString;
  name: string;
  emoji: string;
  priceCents: number;
  mode: string;
  storeUrl?: string | null;
  imageUrl?: string | null;
  note?: string | null;
}
```
### Return Type
Recall that executing the `UpdateGift` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateGiftData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateGiftData {
  gift_updateMany: number;
}
```
### Using `UpdateGift`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateGift, UpdateGiftVariables } from '@minha-lista/dataconnect';

// The `UpdateGift` mutation requires an argument of type `UpdateGiftVariables`:
const updateGiftVars: UpdateGiftVariables = {
  id: ..., 
  name: ..., 
  emoji: ..., 
  priceCents: ..., 
  mode: ..., 
  storeUrl: ..., // optional
  imageUrl: ..., // optional
  note: ..., // optional
};

// Call the `updateGift()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateGift(updateGiftVars);
// Variables can be defined inline as well.
const { data } = await updateGift({ id: ..., name: ..., emoji: ..., priceCents: ..., mode: ..., storeUrl: ..., imageUrl: ..., note: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateGift(dataConnect, updateGiftVars);

console.log(data.gift_updateMany);

// Or, you can use the `Promise` API.
updateGift(updateGiftVars).then((response) => {
  const data = response.data;
  console.log(data.gift_updateMany);
});
```

### Using `UpdateGift`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateGiftRef, UpdateGiftVariables } from '@minha-lista/dataconnect';

// The `UpdateGift` mutation requires an argument of type `UpdateGiftVariables`:
const updateGiftVars: UpdateGiftVariables = {
  id: ..., 
  name: ..., 
  emoji: ..., 
  priceCents: ..., 
  mode: ..., 
  storeUrl: ..., // optional
  imageUrl: ..., // optional
  note: ..., // optional
};

// Call the `updateGiftRef()` function to get a reference to the mutation.
const ref = updateGiftRef(updateGiftVars);
// Variables can be defined inline as well.
const ref = updateGiftRef({ id: ..., name: ..., emoji: ..., priceCents: ..., mode: ..., storeUrl: ..., imageUrl: ..., note: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateGiftRef(dataConnect, updateGiftVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.gift_updateMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.gift_updateMany);
});
```

## DeleteGift
You can execute the `DeleteGift` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteGift(vars: DeleteGiftVariables): MutationPromise<DeleteGiftData, DeleteGiftVariables>;

interface DeleteGiftRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteGiftVariables): MutationRef<DeleteGiftData, DeleteGiftVariables>;
}
export const deleteGiftRef: DeleteGiftRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteGift(dc: DataConnect, vars: DeleteGiftVariables): MutationPromise<DeleteGiftData, DeleteGiftVariables>;

interface DeleteGiftRef {
  ...
  (dc: DataConnect, vars: DeleteGiftVariables): MutationRef<DeleteGiftData, DeleteGiftVariables>;
}
export const deleteGiftRef: DeleteGiftRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteGiftRef:
```typescript
const name = deleteGiftRef.operationName;
console.log(name);
```

### Variables
The `DeleteGift` mutation requires an argument of type `DeleteGiftVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteGiftVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteGift` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteGiftData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteGiftData {
  gift_deleteMany: number;
}
```
### Using `DeleteGift`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteGift, DeleteGiftVariables } from '@minha-lista/dataconnect';

// The `DeleteGift` mutation requires an argument of type `DeleteGiftVariables`:
const deleteGiftVars: DeleteGiftVariables = {
  id: ..., 
};

// Call the `deleteGift()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteGift(deleteGiftVars);
// Variables can be defined inline as well.
const { data } = await deleteGift({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteGift(dataConnect, deleteGiftVars);

console.log(data.gift_deleteMany);

// Or, you can use the `Promise` API.
deleteGift(deleteGiftVars).then((response) => {
  const data = response.data;
  console.log(data.gift_deleteMany);
});
```

### Using `DeleteGift`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteGiftRef, DeleteGiftVariables } from '@minha-lista/dataconnect';

// The `DeleteGift` mutation requires an argument of type `DeleteGiftVariables`:
const deleteGiftVars: DeleteGiftVariables = {
  id: ..., 
};

// Call the `deleteGiftRef()` function to get a reference to the mutation.
const ref = deleteGiftRef(deleteGiftVars);
// Variables can be defined inline as well.
const ref = deleteGiftRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteGiftRef(dataConnect, deleteGiftVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.gift_deleteMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.gift_deleteMany);
});
```

## DeleteRsvp
You can execute the `DeleteRsvp` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteRsvp(vars: DeleteRsvpVariables): MutationPromise<DeleteRsvpData, DeleteRsvpVariables>;

interface DeleteRsvpRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteRsvpVariables): MutationRef<DeleteRsvpData, DeleteRsvpVariables>;
}
export const deleteRsvpRef: DeleteRsvpRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteRsvp(dc: DataConnect, vars: DeleteRsvpVariables): MutationPromise<DeleteRsvpData, DeleteRsvpVariables>;

interface DeleteRsvpRef {
  ...
  (dc: DataConnect, vars: DeleteRsvpVariables): MutationRef<DeleteRsvpData, DeleteRsvpVariables>;
}
export const deleteRsvpRef: DeleteRsvpRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteRsvpRef:
```typescript
const name = deleteRsvpRef.operationName;
console.log(name);
```

### Variables
The `DeleteRsvp` mutation requires an argument of type `DeleteRsvpVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteRsvpVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteRsvp` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteRsvpData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteRsvpData {
  rsvp_deleteMany: number;
}
```
### Using `DeleteRsvp`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteRsvp, DeleteRsvpVariables } from '@minha-lista/dataconnect';

// The `DeleteRsvp` mutation requires an argument of type `DeleteRsvpVariables`:
const deleteRsvpVars: DeleteRsvpVariables = {
  id: ..., 
};

// Call the `deleteRsvp()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteRsvp(deleteRsvpVars);
// Variables can be defined inline as well.
const { data } = await deleteRsvp({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteRsvp(dataConnect, deleteRsvpVars);

console.log(data.rsvp_deleteMany);

// Or, you can use the `Promise` API.
deleteRsvp(deleteRsvpVars).then((response) => {
  const data = response.data;
  console.log(data.rsvp_deleteMany);
});
```

### Using `DeleteRsvp`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteRsvpRef, DeleteRsvpVariables } from '@minha-lista/dataconnect';

// The `DeleteRsvp` mutation requires an argument of type `DeleteRsvpVariables`:
const deleteRsvpVars: DeleteRsvpVariables = {
  id: ..., 
};

// Call the `deleteRsvpRef()` function to get a reference to the mutation.
const ref = deleteRsvpRef(deleteRsvpVars);
// Variables can be defined inline as well.
const ref = deleteRsvpRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteRsvpRef(dataConnect, deleteRsvpVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.rsvp_deleteMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.rsvp_deleteMany);
});
```

## AddContribution
You can execute the `AddContribution` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addContribution(vars: AddContributionVariables): MutationPromise<AddContributionData, AddContributionVariables>;

interface AddContributionRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddContributionVariables): MutationRef<AddContributionData, AddContributionVariables>;
}
export const addContributionRef: AddContributionRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addContribution(dc: DataConnect, vars: AddContributionVariables): MutationPromise<AddContributionData, AddContributionVariables>;

interface AddContributionRef {
  ...
  (dc: DataConnect, vars: AddContributionVariables): MutationRef<AddContributionData, AddContributionVariables>;
}
export const addContributionRef: AddContributionRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addContributionRef:
```typescript
const name = addContributionRef.operationName;
console.log(name);
```

### Variables
The `AddContribution` mutation requires an argument of type `AddContributionVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddContributionVariables {
  giftId: UUIDString;
  guestName: string;
  message: string;
  amountCents: number;
  method: string;
}
```
### Return Type
Recall that executing the `AddContribution` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddContributionData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddContributionData {
  contribution_insert: Contribution_Key;
}
```
### Using `AddContribution`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addContribution, AddContributionVariables } from '@minha-lista/dataconnect';

// The `AddContribution` mutation requires an argument of type `AddContributionVariables`:
const addContributionVars: AddContributionVariables = {
  giftId: ..., 
  guestName: ..., 
  message: ..., 
  amountCents: ..., 
  method: ..., 
};

// Call the `addContribution()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addContribution(addContributionVars);
// Variables can be defined inline as well.
const { data } = await addContribution({ giftId: ..., guestName: ..., message: ..., amountCents: ..., method: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addContribution(dataConnect, addContributionVars);

console.log(data.contribution_insert);

// Or, you can use the `Promise` API.
addContribution(addContributionVars).then((response) => {
  const data = response.data;
  console.log(data.contribution_insert);
});
```

### Using `AddContribution`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addContributionRef, AddContributionVariables } from '@minha-lista/dataconnect';

// The `AddContribution` mutation requires an argument of type `AddContributionVariables`:
const addContributionVars: AddContributionVariables = {
  giftId: ..., 
  guestName: ..., 
  message: ..., 
  amountCents: ..., 
  method: ..., 
};

// Call the `addContributionRef()` function to get a reference to the mutation.
const ref = addContributionRef(addContributionVars);
// Variables can be defined inline as well.
const ref = addContributionRef({ giftId: ..., guestName: ..., message: ..., amountCents: ..., method: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addContributionRef(dataConnect, addContributionVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.contribution_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.contribution_insert);
});
```

## AddRsvp
You can execute the `AddRsvp` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addRsvp(vars: AddRsvpVariables): MutationPromise<AddRsvpData, AddRsvpVariables>;

interface AddRsvpRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddRsvpVariables): MutationRef<AddRsvpData, AddRsvpVariables>;
}
export const addRsvpRef: AddRsvpRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addRsvp(dc: DataConnect, vars: AddRsvpVariables): MutationPromise<AddRsvpData, AddRsvpVariables>;

interface AddRsvpRef {
  ...
  (dc: DataConnect, vars: AddRsvpVariables): MutationRef<AddRsvpData, AddRsvpVariables>;
}
export const addRsvpRef: AddRsvpRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addRsvpRef:
```typescript
const name = addRsvpRef.operationName;
console.log(name);
```

### Variables
The `AddRsvp` mutation requires an argument of type `AddRsvpVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddRsvpVariables {
  listId: UUIDString;
  name: string;
  attending: boolean;
  companions: number;
  message: string;
}
```
### Return Type
Recall that executing the `AddRsvp` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddRsvpData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddRsvpData {
  rsvp_insert: Rsvp_Key;
}
```
### Using `AddRsvp`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addRsvp, AddRsvpVariables } from '@minha-lista/dataconnect';

// The `AddRsvp` mutation requires an argument of type `AddRsvpVariables`:
const addRsvpVars: AddRsvpVariables = {
  listId: ..., 
  name: ..., 
  attending: ..., 
  companions: ..., 
  message: ..., 
};

// Call the `addRsvp()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addRsvp(addRsvpVars);
// Variables can be defined inline as well.
const { data } = await addRsvp({ listId: ..., name: ..., attending: ..., companions: ..., message: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addRsvp(dataConnect, addRsvpVars);

console.log(data.rsvp_insert);

// Or, you can use the `Promise` API.
addRsvp(addRsvpVars).then((response) => {
  const data = response.data;
  console.log(data.rsvp_insert);
});
```

### Using `AddRsvp`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addRsvpRef, AddRsvpVariables } from '@minha-lista/dataconnect';

// The `AddRsvp` mutation requires an argument of type `AddRsvpVariables`:
const addRsvpVars: AddRsvpVariables = {
  listId: ..., 
  name: ..., 
  attending: ..., 
  companions: ..., 
  message: ..., 
};

// Call the `addRsvpRef()` function to get a reference to the mutation.
const ref = addRsvpRef(addRsvpVars);
// Variables can be defined inline as well.
const ref = addRsvpRef({ listId: ..., name: ..., attending: ..., companions: ..., message: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addRsvpRef(dataConnect, addRsvpVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.rsvp_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.rsvp_insert);
});
```

