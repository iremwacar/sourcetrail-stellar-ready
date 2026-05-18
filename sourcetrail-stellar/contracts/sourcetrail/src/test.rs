#![cfg(test)]

use super::*;
use soroban_sdk::{testutils::Address as _, Address, Env, String};

#[test]
fn test_source_trail_lifecycle() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(SourceTrailContract, ());
    let client = SourceTrailContractClient::new(&env, &contract_id);

    let owner = Address::generate(&env);
    let second_owner = Address::generate(&env);
    let item_id = String::from_str(&env, "batch-001");
    let name = String::from_str(&env, "Solar Charger Kit");
    let origin = String::from_str(&env, "Izmir Workshop");

    assert_eq!(client.get_item_count(&owner), 0);
    assert_eq!(client.get_total_items(), 0);
    assert!(!client.has_item(&owner, &item_id));

    let missing = client.get_item(&owner, &item_id);
    assert_eq!(missing.name, String::from_str(&env, "Not found"));
    assert_eq!(missing.status, String::from_str(&env, "Missing"));
    assert!(!missing.active);

    assert_eq!(client.create_item(&owner, &item_id, &name, &origin), 1);
    assert_eq!(client.get_item_count(&owner), 1);
    assert_eq!(client.get_total_items(), 1);
    assert!(client.has_item(&owner, &item_id));

    let item = client.get_item(&owner, &item_id);
    assert_eq!(item.owner, owner);
    assert_eq!(item.item_id, item_id);
    assert_eq!(item.name, name);
    assert_eq!(item.origin, origin);
    assert_eq!(item.status, String::from_str(&env, "Created"));
    assert_eq!(item.update_count, 0);
    assert!(item.active);

    assert_eq!(
        client.create_item(
            &owner,
            &String::from_str(&env, "batch-001"),
            &String::from_str(&env, "Duplicate"),
            &String::from_str(&env, "Duplicate Origin")
        ),
        1
    );
    assert_eq!(client.get_total_items(), 1);

    assert_eq!(
        client.update_status(
            &owner,
            &String::from_str(&env, "batch-001"),
            &String::from_str(&env, "Packed")
        ),
        1
    );
    assert_eq!(
        client.update_status(
            &owner,
            &String::from_str(&env, "batch-001"),
            &String::from_str(&env, "Delivered")
        ),
        2
    );

    let updated = client.get_item(&owner, &String::from_str(&env, "batch-001"));
    assert_eq!(updated.status, String::from_str(&env, "Delivered"));
    assert_eq!(updated.update_count, 2);

    assert!(client.archive_item(&owner, &String::from_str(&env, "batch-001")));
    assert!(!client.has_item(&owner, &String::from_str(&env, "batch-001")));
    assert_eq!(
        client.update_status(
            &owner,
            &String::from_str(&env, "batch-001"),
            &String::from_str(&env, "Returned")
        ),
        0
    );

    assert_eq!(
        client.create_item(
            &second_owner,
            &String::from_str(&env, "batch-002"),
            &String::from_str(&env, "Repair Tool Set"),
            &String::from_str(&env, "Ankara Lab")
        ),
        1
    );
    assert_eq!(client.get_total_items(), 2);
}
