require "test_helper"

class ReadmeTest < ActiveSupport::TestCase
  README = Rails.root.join("README.md")

  test "every image the README shows is in the repo" do
    images = README.read.scan(/(?:!\[[^\]]*\]\(|<img[^>]*src=")([^)"]+)/).flatten.reject { |src| src.start_with?("http") }
    assert_not_empty images, "README should show screenshots"
    images.each { |src| assert Rails.root.join(src).file?, "missing #{src}" }
  end

  test "documents the deploy steps only the owner can do" do
    text = README.read
    %w[render.yaml R2_BUCKET DEMO_DATABASE_URL].each { |key| assert_includes text, key }
  end
end
