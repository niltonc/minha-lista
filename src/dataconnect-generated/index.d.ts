import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface AddContributionData {
  contribution_insert: Contribution_Key;
}

export interface AddContributionVariables {
  giftId: UUIDString;
  guestName: string;
  message: string;
  amountCents: number;
  method: string;
}

export interface AddGiftData {
  gift_insert: Gift_Key;
}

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

export interface AddRsvpData {
  rsvp_insert: Rsvp_Key;
}

export interface AddRsvpVariables {
  listId: UUIDString;
  name: string;
  attending: boolean;
  companions: number;
  message: string;
}

export interface Contribution_Key {
  id: UUIDString;
  __typename?: 'Contribution_Key';
}

export interface CreateListData {
  giftList_insert: GiftList_Key;
}

export interface CreateListVariables {
  slug: string;
  title: string;
  eventType: string;
  eventDate?: DateString | null;
  location: string;
  description: string;
  theme: string;
}

export interface DeleteGiftData {
  gift_deleteMany: number;
}

export interface DeleteGiftVariables {
  id: UUIDString;
}

export interface DeleteListData {
  giftList_deleteMany: number;
}

export interface DeleteListVariables {
  id: UUIDString;
}

export interface DeleteRsvpData {
  rsvp_deleteMany: number;
}

export interface DeleteRsvpVariables {
  id: UUIDString;
}

export interface GiftList_Key {
  id: UUIDString;
  __typename?: 'GiftList_Key';
}

export interface Gift_Key {
  id: UUIDString;
  __typename?: 'Gift_Key';
}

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

export interface OwnerListVariables {
  id: UUIDString;
}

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

export interface PublicListVariables {
  slug: string;
}

export interface Rsvp_Key {
  id: UUIDString;
  __typename?: 'Rsvp_Key';
}

export interface SlugTakenData {
  giftLists: ({
    id: UUIDString;
  } & GiftList_Key)[];
}

export interface SlugTakenVariables {
  slug: string;
}

export interface UpdateGiftData {
  gift_updateMany: number;
}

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

export interface UpdateListData {
  giftList_updateMany: number;
}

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

interface CreateListRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateListVariables): MutationRef<CreateListData, CreateListVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateListVariables): MutationRef<CreateListData, CreateListVariables>;
  operationName: string;
}
export const createListRef: CreateListRef;

export function createList(vars: CreateListVariables): MutationPromise<CreateListData, CreateListVariables>;
export function createList(dc: DataConnect, vars: CreateListVariables): MutationPromise<CreateListData, CreateListVariables>;

interface UpdateListRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateListVariables): MutationRef<UpdateListData, UpdateListVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateListVariables): MutationRef<UpdateListData, UpdateListVariables>;
  operationName: string;
}
export const updateListRef: UpdateListRef;

export function updateList(vars: UpdateListVariables): MutationPromise<UpdateListData, UpdateListVariables>;
export function updateList(dc: DataConnect, vars: UpdateListVariables): MutationPromise<UpdateListData, UpdateListVariables>;

interface DeleteListRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteListVariables): MutationRef<DeleteListData, DeleteListVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteListVariables): MutationRef<DeleteListData, DeleteListVariables>;
  operationName: string;
}
export const deleteListRef: DeleteListRef;

export function deleteList(vars: DeleteListVariables): MutationPromise<DeleteListData, DeleteListVariables>;
export function deleteList(dc: DataConnect, vars: DeleteListVariables): MutationPromise<DeleteListData, DeleteListVariables>;

interface AddGiftRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddGiftVariables): MutationRef<AddGiftData, AddGiftVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddGiftVariables): MutationRef<AddGiftData, AddGiftVariables>;
  operationName: string;
}
export const addGiftRef: AddGiftRef;

export function addGift(vars: AddGiftVariables): MutationPromise<AddGiftData, AddGiftVariables>;
export function addGift(dc: DataConnect, vars: AddGiftVariables): MutationPromise<AddGiftData, AddGiftVariables>;

interface UpdateGiftRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateGiftVariables): MutationRef<UpdateGiftData, UpdateGiftVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateGiftVariables): MutationRef<UpdateGiftData, UpdateGiftVariables>;
  operationName: string;
}
export const updateGiftRef: UpdateGiftRef;

export function updateGift(vars: UpdateGiftVariables): MutationPromise<UpdateGiftData, UpdateGiftVariables>;
export function updateGift(dc: DataConnect, vars: UpdateGiftVariables): MutationPromise<UpdateGiftData, UpdateGiftVariables>;

interface DeleteGiftRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteGiftVariables): MutationRef<DeleteGiftData, DeleteGiftVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteGiftVariables): MutationRef<DeleteGiftData, DeleteGiftVariables>;
  operationName: string;
}
export const deleteGiftRef: DeleteGiftRef;

export function deleteGift(vars: DeleteGiftVariables): MutationPromise<DeleteGiftData, DeleteGiftVariables>;
export function deleteGift(dc: DataConnect, vars: DeleteGiftVariables): MutationPromise<DeleteGiftData, DeleteGiftVariables>;

interface DeleteRsvpRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteRsvpVariables): MutationRef<DeleteRsvpData, DeleteRsvpVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteRsvpVariables): MutationRef<DeleteRsvpData, DeleteRsvpVariables>;
  operationName: string;
}
export const deleteRsvpRef: DeleteRsvpRef;

export function deleteRsvp(vars: DeleteRsvpVariables): MutationPromise<DeleteRsvpData, DeleteRsvpVariables>;
export function deleteRsvp(dc: DataConnect, vars: DeleteRsvpVariables): MutationPromise<DeleteRsvpData, DeleteRsvpVariables>;

interface AddContributionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddContributionVariables): MutationRef<AddContributionData, AddContributionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddContributionVariables): MutationRef<AddContributionData, AddContributionVariables>;
  operationName: string;
}
export const addContributionRef: AddContributionRef;

export function addContribution(vars: AddContributionVariables): MutationPromise<AddContributionData, AddContributionVariables>;
export function addContribution(dc: DataConnect, vars: AddContributionVariables): MutationPromise<AddContributionData, AddContributionVariables>;

interface AddRsvpRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddRsvpVariables): MutationRef<AddRsvpData, AddRsvpVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddRsvpVariables): MutationRef<AddRsvpData, AddRsvpVariables>;
  operationName: string;
}
export const addRsvpRef: AddRsvpRef;

export function addRsvp(vars: AddRsvpVariables): MutationPromise<AddRsvpData, AddRsvpVariables>;
export function addRsvp(dc: DataConnect, vars: AddRsvpVariables): MutationPromise<AddRsvpData, AddRsvpVariables>;

interface MyListsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<MyListsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<MyListsData, undefined>;
  operationName: string;
}
export const myListsRef: MyListsRef;

export function myLists(options?: ExecuteQueryOptions): QueryPromise<MyListsData, undefined>;
export function myLists(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<MyListsData, undefined>;

interface OwnerListRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: OwnerListVariables): QueryRef<OwnerListData, OwnerListVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: OwnerListVariables): QueryRef<OwnerListData, OwnerListVariables>;
  operationName: string;
}
export const ownerListRef: OwnerListRef;

export function ownerList(vars: OwnerListVariables, options?: ExecuteQueryOptions): QueryPromise<OwnerListData, OwnerListVariables>;
export function ownerList(dc: DataConnect, vars: OwnerListVariables, options?: ExecuteQueryOptions): QueryPromise<OwnerListData, OwnerListVariables>;

interface SlugTakenRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: SlugTakenVariables): QueryRef<SlugTakenData, SlugTakenVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: SlugTakenVariables): QueryRef<SlugTakenData, SlugTakenVariables>;
  operationName: string;
}
export const slugTakenRef: SlugTakenRef;

export function slugTaken(vars: SlugTakenVariables, options?: ExecuteQueryOptions): QueryPromise<SlugTakenData, SlugTakenVariables>;
export function slugTaken(dc: DataConnect, vars: SlugTakenVariables, options?: ExecuteQueryOptions): QueryPromise<SlugTakenData, SlugTakenVariables>;

interface PublicListRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: PublicListVariables): QueryRef<PublicListData, PublicListVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: PublicListVariables): QueryRef<PublicListData, PublicListVariables>;
  operationName: string;
}
export const publicListRef: PublicListRef;

export function publicList(vars: PublicListVariables, options?: ExecuteQueryOptions): QueryPromise<PublicListData, PublicListVariables>;
export function publicList(dc: DataConnect, vars: PublicListVariables, options?: ExecuteQueryOptions): QueryPromise<PublicListData, PublicListVariables>;

