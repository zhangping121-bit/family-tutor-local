from setupwb import *
with tempfile.TemporaryDirectory() as t:
 home=Path(t)
 wb=home/'.workbuddy'
 for k,v in [('plugins/marketplaces/my-experts/.codebuddy-plugin/marketplace.json',{'plugins':[]}),('plugins/installed_plugins.json',{'plugins':{}}),('experts/custom/demo/experts.json',['other']),('mcp.json',{'mcpServers':{'other':{}}})]:
  p=wb/k;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(v))
 for _ in range(2):assert install(home,home,True)
 assert len(json.loads((wb/'mcp.json').read_text('utf8'))['mcpServers'])==2
 assert json.loads((wb/'experts/custom/demo/experts.json').read_text('utf8'))==['other','family-tutor-wb']
 for dst in [wb/'plugins/marketplaces/my-experts/plugins/family-tutor-wb',wb/'plugins/cache/my-experts/family-tutor-wb/1.2.1']:
  config=json.loads((dst/'mcp.json').read_text('utf8'))['mcpServers']['family_tutor_wb']
  assert Path(config['command']).exists()
  assert len(list((dst/'skills').glob('*/SKILL.md')))==12
 print('PASS')
