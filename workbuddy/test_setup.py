from setupwb import *
with tempfile.TemporaryDirectory() as t:
 home=Path(t)
 wb=home/'.workbuddy'
 for k,v in [('plugins/marketplaces/my-experts/.codebuddy-plugin/marketplace.json',{'plugins':[]}),('plugins/installed_plugins.json',{'plugins':{}}),('experts/custom/demo/experts.json',['other']),('mcp.json',{'mcpServers':{'other':{}}})]:
  p=wb/k;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(v))
 for _ in range(2):assert install(home,home,True)
 assert len(json.loads((wb/'mcp.json').read_text('utf8'))['mcpServers'])==2
 assert json.loads((wb/'experts/custom/demo/experts.json').read_text('utf8'))==['other','family-tutor-wb']
 for dst in [wb/'plugins/marketplaces/my-experts/plugins/family-tutor-wb',wb/'plugins/cache/my-experts/family-tutor-wb/1.3.9']:
  config=json.loads((dst/'mcp.json').read_text('utf8'))['mcpServers']['family_tutor_wb']
  assert Path(config['command']).exists()
  assert len(list((dst/'skills').glob('*/SKILL.md')))==12
 # Upgrade an existing 1.3.8 connector and preserve other experts.
 mcp=wb/'mcp.json'
 config=json.loads(mcp.read_text('utf8'))
 connector=config['mcpServers']['family_tutor_wb']
 connector['command']=str(home/'FamilyTutorWB/1.3.8/app/TutorBridge.exe')
 mcp.write_text(json.dumps(config),encoding='utf8')
 assert install(home,home,True)
 current=json.loads(mcp.read_text('utf8'))['mcpServers']
 assert current['other']=={} and Path(current['family_tutor_wb']['command'])==home/'FamilyTutorWB/1.3.9/app/TutorBridge.exe'
 assert json.loads((wb/'experts/custom/demo/experts.json').read_text('utf8'))==['other','family-tutor-wb']
 assert json.loads((wb/'plugins/installed_plugins.json').read_text('utf8'))['plugins']['family-tutor-wb@my-experts'][0]['version']=='1.3.9'
 print('PASS clean install, repeat install, 1.3.8 upgrade')
