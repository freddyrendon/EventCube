require "test_helper"

class ErrorPagesTest < ActiveSupport::TestCase
  PAGES = %w[400 404 406-unsupported-browser 422 500]

  test "every static error page is EventCube's own, self-contained, with a way home" do
    PAGES.each do |name|
      html = Rails.root.join("public/#{name}.html").read
      assert_includes html, "EventCube", name
      assert_match %r{<a [^>]*href="/"}, html, "#{name} links home"
      assert_no_match %r{<link [^>]*stylesheet|<script}, html, "#{name} must not depend on app assets"
      assert_no_match(/Rails|rubyonrails/i, html, "#{name} still shows the stock Rails page")
    end
  end
end
