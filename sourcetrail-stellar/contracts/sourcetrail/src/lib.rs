#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String};

#[contract]
pub struct SourceTrailContract;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct TrailItem {
    pub owner: Address,
    pub item_id: String,
    pub name: String,
    pub origin: String,
    pub status: String,
    pub update_count: u32,
    pub created_at: u64,
    pub updated_at: u64,
    pub active: bool,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Item(Address, String),
    ItemCount(Address),
    TotalItems,
}

#[contractimpl]
impl SourceTrailContract {
    pub fn create_item(
        env: Env,
        owner: Address,
        item_id: String,
        name: String,
        origin: String,
    ) -> u32 {
        owner.require_auth();

        let item_key = DataKey::Item(owner.clone(), item_id.clone());
        let count_key = DataKey::ItemCount(owner.clone());
        let mut owner_count: u32 = env.storage().persistent().get(&count_key).unwrap_or(0);

        if env.storage().persistent().has(&item_key) {
            return owner_count;
        }

        let mut total_items: u32 = env
            .storage()
            .instance()
            .get(&DataKey::TotalItems)
            .unwrap_or(0);

        owner_count += 1;
        total_items += 1;

        let now = env.ledger().timestamp();
        let item = TrailItem {
            owner,
            item_id,
            name,
            origin,
            status: String::from_str(&env, "Created"),
            update_count: 0,
            created_at: now,
            updated_at: now,
            active: true,
        };

        env.storage().persistent().set(&item_key, &item);
        env.storage().persistent().set(&count_key, &owner_count);
        env.storage()
            .instance()
            .set(&DataKey::TotalItems, &total_items);

        owner_count
    }

    pub fn update_status(env: Env, owner: Address, item_id: String, status: String) -> u32 {
        owner.require_auth();

        let item_key = DataKey::Item(owner, item_id);
        let item: Option<TrailItem> = env.storage().persistent().get(&item_key);

        match item {
            Some(mut existing) if existing.active => {
                existing.status = status;
                existing.update_count += 1;
                existing.updated_at = env.ledger().timestamp();
                env.storage().persistent().set(&item_key, &existing);
                existing.update_count
            }
            _ => 0,
        }
    }

    pub fn archive_item(env: Env, owner: Address, item_id: String) -> bool {
        owner.require_auth();

        let item_key = DataKey::Item(owner, item_id);
        let item: Option<TrailItem> = env.storage().persistent().get(&item_key);

        match item {
            Some(mut existing) if existing.active => {
                existing.active = false;
                existing.updated_at = env.ledger().timestamp();
                env.storage().persistent().set(&item_key, &existing);
                true
            }
            _ => false,
        }
    }

    pub fn has_item(env: Env, owner: Address, item_id: String) -> bool {
        let item: Option<TrailItem> = env
            .storage()
            .persistent()
            .get(&DataKey::Item(owner, item_id));

        item.map(|record| record.active).unwrap_or(false)
    }

    pub fn get_item(env: Env, owner: Address, item_id: String) -> TrailItem {
        env.storage()
            .persistent()
            .get(&DataKey::Item(owner.clone(), item_id.clone()))
            .unwrap_or(TrailItem {
                owner,
                item_id,
                name: String::from_str(&env, "Not found"),
                origin: String::from_str(&env, "-"),
                status: String::from_str(&env, "Missing"),
                update_count: 0,
                created_at: 0,
                updated_at: 0,
                active: false,
            })
    }

    pub fn get_item_count(env: Env, owner: Address) -> u32 {
        env.storage()
            .persistent()
            .get(&DataKey::ItemCount(owner))
            .unwrap_or(0)
    }

    pub fn get_total_items(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&DataKey::TotalItems)
            .unwrap_or(0)
    }
}

mod test;
