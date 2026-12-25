
module Api
  class TestController < Api::BaseController
    def index
      chat = RubyLLM.chat(
        model: "qwen/qwen3-32b",
        provider: :openai,
        assume_model_exists: true
      )

      prompt = <<~PROMPT
        Does the following README look AI-generated?
        Answer in yes or no, and provide a short explanation of why you think so.
        README:
        #{params[:readme]}
      PROMPT

      response = chat.ask(prompt)
      original_response = response.raw.body

      render json: {
        content: response.content,
        cost: original_response["usage"]["cost"]
      }, status: :ok
    end
  end
end
