require "test_helper"

class StorageConfigTest < ActiveSupport::TestCase
  def r2_config(env)
    with_env(env) do
      yaml = ERB.new(Rails.root.join("config/storage.yml").read).result
      YAML.safe_load(yaml, aliases: true).fetch("r2")
    end
  end

  def with_env(values)
    saved = values.keys.to_h { |k| [ k, ENV[k] ] }
    values.each { |k, v| ENV[k] = v }
    yield
  ensure
    saved.each { |k, v| ENV[k] = v }
  end

  test "the R2 service reads its account, bucket and keys from the environment" do
    config = r2_config("R2_ACCOUNT_ID" => "abc123", "R2_BUCKET" => "eventcube", "R2_ACCESS_KEY_ID" => "key", "R2_SECRET_ACCESS_KEY" => "secret")

    assert_equal "S3", config["service"]
    assert_equal "https://abc123.r2.cloudflarestorage.com", config["endpoint"]
    assert_equal "auto", config["region"]
    assert_equal [ "eventcube", "key", "secret" ], config.values_at("bucket", "access_key_id", "secret_access_key")
  end

  test "only sends checksums when an operation requires them, which R2 accepts" do
    config = r2_config("R2_ACCOUNT_ID" => "abc123", "R2_BUCKET" => "eventcube", "R2_ACCESS_KEY_ID" => "key", "R2_SECRET_ACCESS_KEY" => "secret")
    assert_equal [ "when_required", "when_required" ], config.values_at("request_checksum_calculation", "response_checksum_validation")

    service = ActiveStorage::Service.configure(:r2, { r2: config.symbolize_keys })
    assert_equal "when_required", service.client.client.config.request_checksum_calculation
  end

  test "image variants are off, since the app never makes them (no ruby-vips needed)" do
    assert_equal :disabled, Rails.application.config.active_storage.variant_processor
  end
end
