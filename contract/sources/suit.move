#[allow(unused_use, lint(self_transfer))]
module contract::suit;

use std::string::String;
use std::type_name::TypeName;
use sui::address;
use sui::clock::{Self, Clock};
use sui::event;
use sui::package::{Self, Publisher};

#[test_only]
use sui::test_scenario as ts;
#[test_only]
use sui::test_utils::{destroy};

public struct SUIT has drop {}

public struct Suit has key {
    id: UID,
    text: String,
    owner: address,
    timestamp: u64,
}

public struct SuitProfile has key, store {
    id: UID,
    name: String,
    username: String,
    bio: String,
    owner: address,
    image_url: String,
    timestamp: u64,
}

public struct SuitCreated has copy, drop {
    suit_id: ID,
    text: String,
    owner: address,
    timestamp: u64,
}

public struct SuiProfileCreated has copy, drop {
    profile_id: ID,
    name: String,
    username: String,
    image_url: String,
    owner: address,
    timestamp: u64,
}

fun new_profile(
    name: String,
    username: String,
    bio: String,
    image_url: String,
    clock: &Clock,
    ctx: &mut TxContext,
): SuitProfile {
    let profile = SuitProfile {
        id: object::new(ctx),
        name: name,
        bio: bio,
        username: username,
        image_url: image_url,
        owner: ctx.sender(),
        timestamp: clock.timestamp_ms(),
    };
    return profile
}

fun new_suit(text: String, clock: &Clock, ctx: &mut TxContext): Suit {
    let suit = Suit {
        id: object::new(ctx),
        text: text,
        owner: ctx.sender(),
        timestamp: clock.timestamp_ms(),
    };
    return suit
}

public fun create_suit(text: String, clock: &Clock, ctx: &mut TxContext) {
    let suit = new_suit(text, clock, ctx);
    event::emit(SuitCreated {
        suit_id: suit.id.to_inner(),
        text: suit.text,
        owner: suit.owner,
        timestamp: suit.timestamp,
    });
    transfer::transfer(suit, ctx.sender());
}

public fun create_profile(
    name: String,
    username: String,
    bio: String,
    image_url: String,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    let profile = new_profile(name, username, bio, image_url, clock, ctx);

    event::emit(SuiProfileCreated {
        profile_id: profile.id.to_inner(),
        name: profile.name,
        username: profile.username,
        image_url: profile.image_url,
        owner: profile.owner,
        timestamp: profile.timestamp,
    });

    transfer::transfer(profile, ctx.sender());
}

fun init(otw: SUIT, ctx: &mut TxContext) {
    let publisher: Publisher = package::claim(otw, ctx);

    transfer::public_transfer(publisher, ctx.sender())
}

#[test_only]
const ADD: address = @0x1;
#[test]
fun create_suit_test() {
    let mut scenario = ts::begin(ADD);
    init(SUIT {}, scenario.ctx());

    scenario.next_tx(ADD);
    let clock = clock::create_for_testing(scenario.ctx());
    let suit = new_suit(
        b"New suit Post".to_string(),
        &clock,
        scenario.ctx(),
    );

    assert!(suit.text == b"New suit Post".to_string(), 400);
    destroy(suit);
    clock.destroy_for_testing();

    scenario.end();
}
