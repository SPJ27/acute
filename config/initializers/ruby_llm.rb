require "ruby_llm"

RubyLLM.configure do |config|
  config.openai_api_key = ENV.fetch("HACKCLUB_AI_API_KEY", nil)
  config.openai_api_base = "https://ai.hackclub.com/proxy/v1"
end
